export interface Item {
  id: string;
  name: string;
  category: string;
  unit: string;
}

export interface Supplier {
  id: string;
  name: string;
  rating: number; // 1-5
  contact?: string;
}

// Stores the known relationship between a supplier's messy name and our clean catalog ID
export interface NameMapping {
  supplierId: string;
  supplierItemName: string;
  masterItemId: string;
}

export interface PriceEntry {
  id: string;
  itemId: string; // Link to Item
  supplierId: string; // Link to Supplier
  price: number;
  updatedAt: string;
  supplierItemName: string; // The original name used by supplier
}

// Used during the AI Mapping process (temporary state)
export interface MappingSuggestion {
  originalName: string;
  suggestedItemId: string | null; // null if new item
  suggestedPrice: number;
  confidence: number; // 0 to 1
  reason: string;
  isExistingMapping: boolean;
}

export type ViewState = 'dashboard' | 'catalog' | 'suppliers' | 'mapping' | 'matrix' | 'order' | 'audit';

export interface OrderPlan {
  items: {
    itemId: string;
    itemName: string;
    quantity: number;
    supplierId: string;
    supplierName: string;
    unitPrice: number;
    totalPrice: number;
  }[];
  totalCost: number;
  summary: string;
}
