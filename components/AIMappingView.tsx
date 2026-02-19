import React, { useState, useEffect } from 'react';
import { Item, Supplier, MappingSuggestion, PriceEntry, NameMapping } from '../types';
import { reconcileQuote } from '../services/geminiService';
import { ArrowRight, Bot, Check, AlertTriangle, Save, RefreshCw, Upload, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';

interface AIMappingViewProps {
  items: Item[];
  suppliers: Supplier[];
  setPrices: React.Dispatch<React.SetStateAction<PriceEntry[]>>;
  mappings: NameMapping[];
  setMappings: React.Dispatch<React.SetStateAction<NameMapping[]>>;
}

const AIMappingView: React.FC<AIMappingViewProps> = ({ items, suppliers, setPrices, mappings, setMappings }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedSupplier, setSelectedSupplier] = useState<string>('');
  const [rawQuote, setRawQuote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [suggestions, setSuggestions] = useState<MappingSuggestion[]>([]);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.7);

  // Excel Upload State
  const [useExcel, setUseExcel] = useState(false);
  const [excelHeaders, setExcelHeaders] = useState<string[]>([]);
  const [excelData, setExcelData] = useState<any[][]>([]);
  const [colMapping, setColMapping] = useState({ nameIdx: -1, priceIdx: -1 });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      // Get raw data as array of arrays
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

      if (jsonData.length > 0) {
        // Assume first row is header
        setExcelHeaders(jsonData[0].map((h: any) => String(h)));
        setExcelData(jsonData.slice(1)); // Data excluding header
        setColMapping({ nameIdx: 0, priceIdx: 1 }); // Default defaults
      }
    } catch (error) {
      alert("Error leyendo el archivo Excel");
    }
  };

  // Auto-generate rawQuote when Excel mapping changes
  useEffect(() => {
    if (useExcel && excelData.length > 0 && colMapping.nameIdx >= 0 && colMapping.priceIdx >= 0) {
      const generatedText = excelData.map(row => {
        const name = row[colMapping.nameIdx] || '';
        const price = row[colMapping.priceIdx] || '';
        if (!name) return null;
        return `${name} ... $${price}`;
      }).filter(Boolean).join('\n');
      
      setRawQuote(generatedText);
    }
  }, [useExcel, excelData, colMapping]);

  const handleProcess = async () => {
    if (!selectedSupplier || !rawQuote) return;
    setIsProcessing(true);
    
    // Find mappings specific to this supplier
    const supplierMappings = mappings.filter(m => m.supplierId === selectedSupplier);
    const supplierName = suppliers.find(s => s.id === selectedSupplier)?.name || "Unknown";

    try {
      const results = await reconcileQuote(rawQuote, items, supplierName, supplierMappings);
      setSuggestions(results);
      setStep(2);
    } catch (e) {
      alert("Error processing with AI. Check console or API Key.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualMapChange = (idx: number, newItemId: string) => {
    const newSuggestions = [...suggestions];
    newSuggestions[idx].suggestedItemId = newItemId;
    newSuggestions[idx].confidence = 1.0; // User override
    setSuggestions(newSuggestions);
  };

  const handleSave = () => {
    const newPrices: PriceEntry[] = [];
    const newMappings: NameMapping[] = [];

    suggestions.forEach(s => {
      if (s.suggestedItemId) {
        newPrices.push({
          id: crypto.randomUUID(),
          itemId: s.suggestedItemId,
          supplierId: selectedSupplier,
          price: s.suggestedPrice,
          updatedAt: new Date().toISOString(),
          supplierItemName: s.originalName
        });

        const exists = mappings.some(
            m => m.supplierId === selectedSupplier && 
            m.supplierItemName.toLowerCase() === s.originalName.trim().toLowerCase()
        );

        if (!exists) {
            newMappings.push({
                supplierId: selectedSupplier,
                supplierItemName: s.originalName,
                masterItemId: s.suggestedItemId
            });
        }
      }
    });

    setPrices(prev => [...prev, ...newPrices]);
    setMappings(prev => [...prev, ...newMappings]);
    
    // Reset
    setRawQuote('');
    setSuggestions([]);
    setStep(1);
    setUseExcel(false);
    setExcelData([]);
    alert(`Guardado: ${newPrices.length} precios actualizados.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <h2 className="text-3xl font-bold text-slate-900">Mapeo Inteligente</h2>
        {isProcessing && (
            <span className="flex items-center gap-2 px-4 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold animate-pulse">
                <Bot size={16} /> Procesando con Gemini...
            </span>
        )}
      </div>

      {step === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">1. Seleccionar Proveedor</label>
                <select 
                    className="w-full p-4 rounded-xl border-2 border-slate-100 bg-slate-50 focus:border-indigo-500 focus:outline-none transition-all"
                    value={selectedSupplier}
                    onChange={(e) => setSelectedSupplier(e.target.value)}
                >
                    <option value="">-- Seleccionar --</option>
                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
            </div>

            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 flex-1">
                <div className="flex justify-between items-center mb-4">
                  <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">2. Fuente de Datos</label>
                  <div className="flex bg-slate-100 rounded-lg p-1">
                    <button 
                      onClick={() => setUseExcel(false)}
                      className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${!useExcel ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
                    >
                      Texto
                    </button>
                    <button 
                       onClick={() => setUseExcel(true)}
                       className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${useExcel ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}
                    >
                      Excel
                    </button>
                  </div>
                </div>

                {!useExcel ? (
                  <textarea 
                      className="w-full h-64 p-4 rounded-xl border-2 border-slate-100 font-mono text-sm focus:border-indigo-500 focus:outline-none resize-none"
                      placeholder="Ejemplo: Papel Higienico... $5.50"
                      value={rawQuote}
                      onChange={(e) => setRawQuote(e.target.value)}
                  />
                ) : (
                  <div className="space-y-4">
                    <label className="block w-full cursor-pointer border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors">
                        <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} className="hidden" />
                        <FileSpreadsheet className="mx-auto text-indigo-400 mb-2" size={32} />
                        <span className="text-sm font-medium text-slate-600">Click para subir Excel</span>
                    </label>

                    {excelHeaders.length > 0 && (
                      <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
                        <div>
                          <label className="text-xs font-bold text-slate-500 uppercase">Columna Nombre</label>
                          <select 
                            className="w-full mt-1 p-2 rounded-lg border border-slate-200 text-sm"
                            value={colMapping.nameIdx}
                            onChange={(e) => setColMapping(prev => ({...prev, nameIdx: parseInt(e.target.value)}))}
                          >
                            {excelHeaders.map((h, i) => <option key={i} value={i}>{h}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-500 uppercase">Columna Precio</label>
                          <select 
                            className="w-full mt-1 p-2 rounded-lg border border-slate-200 text-sm"
                            value={colMapping.priceIdx}
                            onChange={(e) => setColMapping(prev => ({...prev, priceIdx: parseInt(e.target.value)}))}
                          >
                            {excelHeaders.map((h, i) => <option key={i} value={i}>{h}</option>)}
                          </select>
                        </div>
                      </div>
                    )}
                    
                    <div className="text-xs text-slate-400 text-center">
                      {rawQuote ? `Generadas ${rawQuote.split('\n').length} filas para análisis.` : 'Sube un archivo para previsualizar.'}
                    </div>
                  </div>
                )}
            </div>
          </div>

          <div className="bg-slate-900 text-white p-8 rounded-[2rem] flex flex-col justify-between">
             <div>
                 <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/50">
                     <Bot size={24} className="text-white" />
                 </div>
                 <h3 className="text-xl font-bold mb-2">Motor de Reconciliación</h3>
                 <p className="text-slate-400 text-sm leading-relaxed">
                     Gemini analizará el texto o Excel, identificará productos y precios, y los vinculará con tu Catálogo Maestro.
                 </p>
                 <div className="mt-6 p-4 bg-slate-800 rounded-xl">
                     <p className="text-xs text-slate-400 font-semibold uppercase mb-2">Memoria Activa</p>
                     <p className="text-2xl font-bold">{mappings.filter(m => m.supplierId === selectedSupplier).length}</p>
                     <p className="text-xs text-slate-500">Mapeos aprendidos para este proveedor</p>
                 </div>
             </div>
             
             <button
                onClick={handleProcess}
                disabled={!selectedSupplier || !rawQuote || isProcessing}
                className="w-full bg-white text-slate-900 py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-indigo-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
             >
                {isProcessing ? <RefreshCw className="animate-spin" /> : 'Iniciar Análisis'}
             </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden animate-slideUp">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Check className="text-emerald-500" /> Revisión de Resultados
                </h3>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <span>Sensibilidad AI:</span>
                        <input 
                            type="range" 
                            min="0" max="1" step="0.1" 
                            value={confidenceThreshold}
                            onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                            className="accent-indigo-600"
                        />
                        <span className="font-mono w-8">{(confidenceThreshold * 100).toFixed(0)}%</span>
                    </div>
                    <button 
                        onClick={() => setStep(1)}
                        className="text-slate-500 hover:text-slate-800 font-medium px-4"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={handleSave}
                        className="bg-indigo-600 text-white px-6 py-2 rounded-full font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-transform hover:scale-105 flex items-center gap-2"
                    >
                        <Save size={18} /> Confirmar Todo
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold">
                            <th className="p-4 pl-6">Original (Proveedor)</th>
                            <th className="p-4">Detección AI</th>
                            <th className="p-4">Mapeo Sugerido (Catálogo)</th>
                            <th className="p-4">Precio</th>
                            <th className="p-4">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {suggestions.map((s, idx) => {
                            const isLowConfidence = s.confidence < confidenceThreshold;
                            return (
                                <tr key={idx} className={`hover:bg-slate-50 ${isLowConfidence ? 'bg-amber-50/50' : ''}`}>
                                    <td className="p-4 pl-6 font-mono text-sm text-slate-700">{s.originalName}</td>
                                    <td className="p-4">
                                        <div className="text-xs max-w-[200px] text-slate-500 truncate" title={s.reason}>
                                            {s.reason}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <select 
                                            className={`w-full max-w-xs p-2 rounded-lg text-sm border-2 ${isLowConfidence ? 'border-amber-300 bg-white' : 'border-transparent bg-slate-100'}`}
                                            value={s.suggestedItemId || ''}
                                            onChange={(e) => handleManualMapChange(idx, e.target.value)}
                                        >
                                            <option value="">-- Ignorar / Nuevo --</option>
                                            {items.map(i => (
                                                <option key={i.id} value={i.id}>{i.name}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="p-4 font-bold text-slate-800">${s.suggestedPrice.toFixed(2)}</td>
                                    <td className="p-4">
                                        {s.isExistingMapping ? (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-100 text-emerald-700 text-xs font-bold">
                                                <Check size={12} /> Memoria
                                            </span>
                                        ) : isLowConfidence ? (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-100 text-amber-700 text-xs font-bold">
                                                <AlertTriangle size={12} /> {(s.confidence * 100).toFixed(0)}%
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-100 text-blue-700 text-xs font-bold">
                                                <Bot size={12} /> Auto
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
      )}
    </div>
  );
};

export default AIMappingView;