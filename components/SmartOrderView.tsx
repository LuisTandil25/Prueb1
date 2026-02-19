import React, { useState } from 'react';
import { Item, Supplier, PriceEntry } from '../types';
import { optimizeOrderWithAI } from '../services/geminiService';
import { Wand2, Download, ShoppingBag } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface SmartOrderViewProps {
  items: Item[];
  suppliers: Supplier[];
  prices: PriceEntry[];
}

const SmartOrderView: React.FC<SmartOrderViewProps> = ({ items, suppliers, prices }) => {
  const [orderText, setOrderText] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleOptimize = async () => {
    if (!orderText) return;
    setLoading(true);
    const plan = await optimizeOrderWithAI(orderText, items, prices, suppliers);
    setResult(plan);
    setLoading(false);
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Plan_de_Compra_Optimizado.md';
    a.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-8rem)]">
      <div className="flex flex-col space-y-6">
        <div>
           <h2 className="text-3xl font-bold text-slate-900">Optimización de Pedidos</h2>
           <p className="text-slate-500 mt-2">Pega tu lista de necesidades y la IA calculará la compra más económica distribuyendo proveedores.</p>
        </div>

        <div className="flex-1 bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 flex flex-col">
           <textarea
             className="flex-1 w-full p-4 rounded-xl border-2 border-slate-100 resize-none focus:border-indigo-500 focus:outline-none font-mono text-sm leading-relaxed"
             placeholder={`Lista de Requerimientos:
- 50 Laptops Dell
- 200 Cajas Papel A4
- 20 Galones de Cloro
- 500 Unidades de Café`}
             value={orderText}
             onChange={(e) => setOrderText(e.target.value)}
           />
           <div className="mt-4 flex justify-end">
              <button
                onClick={handleOptimize}
                disabled={loading || !orderText}
                className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-50 transition-all flex items-center gap-2 shadow-lg"
              >
                {loading ? <Wand2 className="animate-spin" /> : <Wand2 />}
                {loading ? 'Calculando...' : 'Optimizar Costos'}
              </button>
           </div>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 flex flex-col overflow-hidden h-full">
         <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <ShoppingBag size={20} className="text-indigo-600" /> Plan de Compra
            </h3>
            {result && (
                <button onClick={handleDownload} className="text-slate-500 hover:text-indigo-600 transition-colors">
                    <Download size={20} />
                </button>
            )}
         </div>
         
         <div className="flex-1 overflow-y-auto p-8 bg-white">
            {!result ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-4">
                    <Wand2 size={48} />
                    <p className="font-medium">Los resultados aparecerán aquí</p>
                </div>
            ) : (
                <div className="prose prose-indigo prose-sm max-w-none">
                    <ReactMarkdown>{result}</ReactMarkdown>
                </div>
            )}
         </div>
      </div>
    </div>
  );
};

export default SmartOrderView;
