import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Item, Supplier, MappingSuggestion, PriceEntry, NameMapping } from '../types';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MAPPING_MODEL = 'gemini-2.5-flash-latest'; // Fast model for row-by-row mapping
const ANALYSIS_MODEL = 'gemini-3-pro-preview'; // Smarter model for complex analysis

/**
 * Parses raw quote text and attempts to map it to the Master Catalog.
 */
export const reconcileQuote = async (
  quoteText: string,
  catalog: Item[],
  supplierName: string,
  existingMappings: NameMapping[]
): Promise<MappingSuggestion[]> => {
  
  const catalogList = catalog.map(c => `${c.id}: ${c.name} (${c.unit})`).join('\n');
  
  // We filter out items that are already known strictly by exact string match on client side usually,
  // but here we let Gemini know the context or process the raw text.
  // To make this efficient, we ask Gemini to extract structured data.

  const prompt = `
    You are a procurement expert. I have a Master Catalog of items.
    I have a raw text quote from a supplier named "${supplierName}".
    
    Task:
    1. Extract each line item from the quote (product name and price).
    2. Try to find the BEST match in the Master Catalog ID.
    3. If the confidence is high (>0.8), assign the ID. If not, or if it looks like a new item, set ID to null.
    4. Ignore irrelevant lines (headers, footers, page numbers).
    
    Master Catalog:
    ${catalogList}
    
    Raw Quote:
    ${quoteText}
  `;

  // Define schema for structured output
  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        originalName: { type: Type.STRING, description: "The product name exactly as it appears in the quote" },
        suggestedItemId: { type: Type.STRING, description: "The ID from the Master Catalog, or null if no match found", nullable: true },
        suggestedPrice: { type: Type.NUMBER, description: "The unit price detected" },
        confidence: { type: Type.NUMBER, description: "Confidence score between 0.0 and 1.0" },
        reason: { type: Type.STRING, description: "Brief reason for the match" },
      },
      required: ["originalName", "suggestedPrice", "confidence", "reason"]
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: MAPPING_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.1 // Low temperature for deterministic mapping
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const suggestions: MappingSuggestion[] = JSON.parse(text);

    // Post-process: Mark items that match existing mappings as 100% confident
    return suggestions.map(s => {
      const known = existingMappings.find(m => m.supplierItemName.trim().toLowerCase() === s.originalName.trim().toLowerCase());
      if (known) {
        return { ...s, suggestedItemId: known.masterItemId, confidence: 1.0, isExistingMapping: true, reason: "Matches previous manual mapping" };
      }
      return { ...s, isExistingMapping: false };
    });

  } catch (error) {
    console.error("Error in reconcileQuote:", error);
    throw error;
  }
};

/**
 * Optimizes a purchasing order based on cheapest prices.
 */
export const optimizeOrderWithAI = async (
  orderRequest: string,
  items: Item[],
  prices: PriceEntry[],
  suppliers: Supplier[]
): Promise<string> => {
  
  // Construct a context of available prices
  // In a real app with huge data, we'd pre-filter. Here we send context to Gemini.
  
  const priceContext = prices.map(p => {
    const item = items.find(i => i.id === p.itemId);
    const supplier = suppliers.find(s => s.id === p.supplierId);
    if (!item || !supplier) return null;
    return `Item: ${item.name} (ID: ${item.id}) | Supplier: ${supplier.name} | Price: $${p.price}`;
  }).filter(Boolean).join('\n');

  const prompt = `
    Act as a Smart Procurement Assistant.
    
    Goal: Create an optimized purchasing plan to minimize total cost.
    
    Input Order Request:
    ${orderRequest}
    
    Available Market Prices:
    ${priceContext}
    
    Instructions:
    1. Identify the items requested in the order.
    2. For each item, find the supplier with the lowest price.
    3. Calculate totals.
    4. Generate a Markdown report.
    5. Include a summary table: Item | Qty | Best Supplier | Unit Price | Total.
    6. Highlight total savings compared to buying everything from the most expensive supplier for each item.
    7. If an item requested is not in the price list, note it as "Unavailable".
  `;

  try {
    const response = await ai.models.generateContent({
      model: ANALYSIS_MODEL,
      contents: prompt
    });
    return response.text || "Could not generate plan.";
  } catch (error) {
    console.error("Error optimizing order:", error);
    return "Error generating optimization plan.";
  }
};

/**
 * Performs a macro audit of the procurement data.
 */
export const performAudit = async (
  items: Item[],
  suppliers: Supplier[],
  prices: PriceEntry[]
): Promise<string> => {

  const dataSummary = `
    Total Items: ${items.length}
    Total Suppliers: ${suppliers.length}
    Total Price Entries: ${prices.length}
    
    Sample Price Data (first 50 entries):
    ${prices.slice(0, 50).map(p => JSON.stringify(p)).join('\n')}
  `;

  const prompt = `
    Act as a Senior Procurement Auditor. Analyze the provided dataset summary.
    
    Detect:
    1. Monopolies: Items supplied by only one supplier.
    2. Competitiveness: Rank suppliers by who has the best pricing most often.
    3. Potential Savings: Estimate leakage if we are not buying efficiently.
    4. Data Gaps: What categories seem under-supplied?
    
    Data:
    ${dataSummary}
    
    Output Format: Professional Markdown report with emoji indicators for severity (🔴 High, 🟡 Medium, 🟢 Good).
  `;

  try {
    const response = await ai.models.generateContent({
      model: ANALYSIS_MODEL,
      contents: prompt
    });
    return response.text || "Audit failed.";
  } catch (error) {
    console.error("Audit error:", error);
    return "Could not perform audit.";
  }
};
