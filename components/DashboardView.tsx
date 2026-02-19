import React, { useState } from 'react';
import { Item, Supplier, PriceEntry } from '../types';
import { performAudit } from '../services/geminiService';
import { FileSearch, TrendingDown, Users, Package } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface DashboardViewProps {
  items: Item[];
  suppliers: Supplier[];
  prices: PriceEntry[];
}

const DashboardView: React.FC<DashboardViewProps> = ({ items, suppliers, prices }) => {
  const [auditReport, setAuditReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const runAudit = async () => {
    setLoading(true);
    const report = await performAudit(items, suppliers, prices);
    setAuditReport(report);
    setLoading(false);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-slate-900 text-white p-6 rounded-[2rem] shadow-xl shadow-slate-900/10">
               <div className="flex items-start justify-between">
                   <div>
                       <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Total Productos</p>
                       <p className="text-4xl font-bold mt-2">{items.length}</p>
                   </div>
                   <div className="bg-slate-800 p-3 rounded-xl"><Package className="text-indigo-400" /></div>
               </div>
           </div>
           <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
               <div className="flex items-start justify-between">
                   <div>
                       <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Proveedores Activos</p>
                       <p className="text-4xl font-bold mt-2 text-slate-800">{suppliers.length}</p>
                   </div>
                   <div className="bg-indigo-50 p-3 rounded-xl"><Users className="text-indigo-600" /></div>
               </div>
           </div>
           <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
               <div className="flex items-start justify-between">
                   <div>
                       <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Precios Rastreados</p>
                       <p className="text-4xl font-bold mt-2 text-slate-800">{prices.length}</p>
                   </div>
                   <div className="bg-emerald-50 p-3 rounded-xl"><TrendingDown className="text-emerald-600" /></div>
               </div>
           </div>
       </div>

       <div className="bg-white rounded-[2rem] shadow-lg shadow-slate-200/50 border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <span className="text-indigo-600">✦</span> Auditoría IA
                    </h2>
                    <p className="text-slate-500 text-sm mt-1">Análisis macro de competitividad y fugas de presupuesto.</p>
                </div>
                <button 
                    onClick={runAudit}
                    disabled={loading}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all flex items-center gap-2"
                >
                    {loading ? <FileSearch className="animate-pulse" /> : <FileSearch />}
                    {loading ? 'Analizando...' : 'Generar Reporte'}
                </button>
            </div>

            <div className="p-8 min-h-[300px]">
                {!auditReport ? (
                    <div className="h-64 flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-200 rounded-2xl">
                        <FileSearch size={48} className="mb-4" />
                        <p>Inicia el análisis para detectar oportunidades de ahorro.</p>
                    </div>
                ) : (
                    <div className="prose prose-slate max-w-none">
                        <ReactMarkdown>{auditReport}</ReactMarkdown>
                    </div>
                )}
            </div>
       </div>
    </div>
  );
};

export default DashboardView;
