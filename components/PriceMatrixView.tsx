import React from 'react';
import { Item, Supplier, PriceEntry } from '../types';
import { Crown, AlertCircle } from 'lucide-react';

interface PriceMatrixViewProps {
  items: Item[];
  suppliers: Supplier[];
  prices: PriceEntry[];
}

const PriceMatrixView: React.FC<PriceMatrixViewProps> = ({ items, suppliers, prices }) => {
  
  const getPrice = (itemId: string, supplierId: string) => {
    // Get latest price
    const entries = prices.filter(p => p.itemId === itemId && p.supplierId === supplierId);
    if (entries.length === 0) return null;
    return entries.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0];
  };

  const getStatsForItem = (itemId: string) => {
    const itemPrices = suppliers.map(s => getPrice(itemId, s.id)).filter(p => p !== null) as PriceEntry[];
    if (itemPrices.length === 0) return { min: 0, max: 0 };
    const values = itemPrices.map(p => p.price);
    return {
        min: Math.min(...values),
        max: Math.max(...values)
    };
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-slate-900">Matriz de Precios</h2>
      
      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse">
            <thead>
                <tr>
                    <th className="p-6 bg-slate-50 sticky left-0 z-10 border-b border-r border-slate-200 min-w-[200px] text-slate-600 text-sm font-semibold">Producto</th>
                    {suppliers.map(s => (
                        <th key={s.id} className="p-6 bg-slate-50 border-b border-slate-200 text-center min-w-[140px]">
                            <div className="font-bold text-slate-800">{s.name}</div>
                            <div className="text-xs text-slate-400 font-normal">Rating: {s.rating}★</div>
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {items.map(item => {
                    const stats = getStatsForItem(item.id);
                    return (
                        <tr key={item.id} className="group hover:bg-slate-50 transition-colors">
                            <td className="p-4 pl-6 bg-white group-hover:bg-slate-50 sticky left-0 z-10 border-r border-slate-100">
                                <div className="font-bold text-slate-800">{item.name}</div>
                                <div className="text-xs text-slate-400">{item.unit}</div>
                            </td>
                            {suppliers.map(s => {
                                const entry = getPrice(item.id, s.id);
                                if (!entry) {
                                    return (
                                        <td key={s.id} className="p-4 text-center text-slate-200 text-2xl font-thin">
                                            -
                                        </td>
                                    );
                                }
                                
                                const isBest = entry.price === stats.min && stats.min > 0;
                                const isWorst = entry.price === stats.max && stats.max > stats.min;

                                return (
                                    <td key={s.id} className="p-4 text-center">
                                        <div className={`
                                            inline-flex flex-col items-center justify-center w-24 py-2 rounded-xl border-2 transition-transform hover:scale-105 cursor-default
                                            ${isBest ? 'bg-emerald-50 border-emerald-200 shadow-sm' : ''}
                                            ${isWorst ? 'bg-rose-50 border-rose-100' : ''}
                                            ${!isBest && !isWorst ? 'bg-white border-slate-100' : ''}
                                        `}>
                                            <div className={`font-bold text-lg ${isBest ? 'text-emerald-700' : isWorst ? 'text-rose-700' : 'text-slate-600'}`}>
                                                ${entry.price.toFixed(2)}
                                            </div>
                                            {isBest && <Crown size={14} className="text-emerald-500 mt-1" fill="currentColor" />}
                                        </div>
                                    </td>
                                );
                            })}
                        </tr>
                    );
                })}
            </tbody>
        </table>
      </div>
    </div>
  );
};

export default PriceMatrixView;
