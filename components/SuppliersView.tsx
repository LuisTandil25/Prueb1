import React, { useState } from 'react';
import { Supplier } from '../types';
import { Plus, Star } from 'lucide-react';

interface SuppliersViewProps {
  suppliers: Supplier[];
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
}

const SuppliersView: React.FC<SuppliersViewProps> = ({ suppliers, setSuppliers }) => {
  const [newSupplierName, setNewSupplierName] = useState('');
  
  const addSupplier = () => {
    if (!newSupplierName.trim()) return;
    setSuppliers(prev => [...prev, { 
      id: crypto.randomUUID(), 
      name: newSupplierName, 
      rating: 3 
    }]);
    setNewSupplierName('');
  };

  const updateRating = (id: string, rating: number) => {
    setSuppliers(prev => prev.map(s => s.id === id ? { ...s, rating } : s));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-slate-900">Proveedores</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Add Card */}
        <div className="bg-white p-6 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col justify-center items-center text-center space-y-4 hover:border-indigo-300 transition-colors">
          <div className="bg-indigo-50 p-4 rounded-full text-indigo-600">
            <Plus size={32} />
          </div>
          <input
            type="text"
            value={newSupplierName}
            onChange={(e) => setNewSupplierName(e.target.value)}
            placeholder="Nombre Empresa"
            className="w-full text-center border-b border-slate-200 focus:border-indigo-500 outline-none pb-2 bg-transparent"
          />
          <button 
            onClick={addSupplier}
            disabled={!newSupplierName}
            className="w-full bg-slate-900 text-white py-2 rounded-xl text-sm font-bold uppercase tracking-wider disabled:opacity-50"
          >
            Agregar
          </button>
        </div>

        {/* Supplier Cards */}
        {suppliers.map(s => (
          <div key={s.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 flex flex-col justify-between group hover:shadow-md transition-shadow">
             <div>
               <div className="flex justify-between items-start">
                  <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-700 font-bold text-xl mb-4">
                    {s.name.charAt(0)}
                  </div>
                  <button className="opacity-0 group-hover:opacity-100 text-xs text-red-400 font-semibold uppercase">Eliminar</button>
               </div>
               <h3 className="text-xl font-bold text-slate-800">{s.name}</h3>
               <p className="text-sm text-slate-500 mt-1">ID: {s.id.slice(0,8)}</p>
             </div>
             
             <div className="mt-6 flex items-center gap-1">
               {[1,2,3,4,5].map(star => (
                 <button 
                   key={star}
                   onClick={() => updateRating(s.id, star)}
                   className={`transition-colors ${star <= s.rating ? 'text-yellow-400' : 'text-slate-200 hover:text-yellow-200'}`}
                 >
                   <Star size={20} fill={star <= s.rating ? "currentColor" : "none"} />
                 </button>
               ))}
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SuppliersView;
