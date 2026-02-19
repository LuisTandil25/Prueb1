import React, { useState } from 'react';
import { Item } from '../types';
import { Plus, Trash2, Upload } from 'lucide-react';
import * as XLSX from 'xlsx';

interface CatalogViewProps {
  items: Item[];
  setItems: React.Dispatch<React.SetStateAction<Item[]>>;
}

const CatalogView: React.FC<CatalogViewProps> = ({ items, setItems }) => {
  const [activeTab, setActiveTab] = useState<'list' | 'add'>('list');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

      const newItems: Item[] = [];
      
      jsonData.forEach((row, index) => {
        if (!row || row.length === 0) return;
        
        // Skip header row if matches Name/Nombre
        if (index === 0 && (String(row[0]).toLowerCase().includes('nombre') || String(row[0]).toLowerCase().includes('name'))) return;

        newItems.push({
            id: crypto.randomUUID(),
            name: String(row[0] || 'Unknown Item').trim(),
            category: String(row[1] || 'General').trim(),
            unit: String(row[2] || 'Unidad').trim()
        });
      });

      setItems(prev => [...prev, ...newItems]);
      setActiveTab('list');
      // Reset input
      e.target.value = '';
    } catch (error) {
      console.error("Error parsing Excel:", error);
      alert("Error al procesar el archivo Excel.");
    }
  };

  const handleDelete = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-3xl font-bold text-slate-900">Catálogo Maestro</h2>
           <p className="text-slate-500 mt-1">Base de datos centralizada de productos aprobados.</p>
        </div>
        <div className="flex bg-white rounded-full p-1 shadow-sm border border-slate-200">
          <button 
            onClick={() => setActiveTab('list')}
            className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${activeTab === 'list' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Inventario
          </button>
          <button 
            onClick={() => setActiveTab('add')}
            className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${activeTab === 'add' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <span className="flex items-center gap-2"><Plus size={16} /> Importar</span>
          </button>
        </div>
      </div>

      {activeTab === 'add' && (
        <div className="bg-white p-12 rounded-[2rem] shadow-sm border border-slate-200 text-center">
          <div className="max-w-md mx-auto space-y-6">
            <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Upload size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-800">Importar Catálogo (Excel)</h3>
            <p className="text-slate-500">Sube un archivo <code>.xls</code> o <code>.xlsx</code>. Las columnas deben seguir el orden: <br/><strong>Nombre, Categoría, Unidad</strong>.</p>
            
            <label className="block w-full cursor-pointer">
                <input 
                    type="file" 
                    accept=".xlsx, .xls"
                    onChange={handleFileUpload}
                    className="block w-full text-sm text-slate-500
                    file:mr-4 file:py-3 file:px-8
                    file:rounded-xl file:border-0
                    file:text-sm file:font-bold file:uppercase file:tracking-wider
                    file:bg-indigo-600 file:text-white
                    hover:file:bg-indigo-700
                    cursor-pointer"
                />
            </label>
            <p className="text-xs text-slate-400 mt-4">El sistema detectará y omitirá automáticamente la fila de encabezados si existe.</p>
          </div>
        </div>
      )}

      {activeTab === 'list' && (
        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="p-6 font-semibold text-slate-600 text-sm">Nombre</th>
                  <th className="p-6 font-semibold text-slate-600 text-sm">Categoría</th>
                  <th className="p-6 font-semibold text-slate-600 text-sm">Unidad</th>
                  <th className="p-6 font-semibold text-slate-600 text-sm text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.length === 0 ? (
                   <tr>
                     <td colSpan={4} className="p-12 text-center text-slate-400">
                       El catálogo está vacío. Importa productos para comenzar.
                     </td>
                   </tr>
                ) : items.map((item) => (
                  <tr key={item.id} className="hover:bg-indigo-50/30 transition-colors group">
                    <td className="p-6 font-medium text-slate-800">{item.name}</td>
                    <td className="p-6 text-slate-500">
                      <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-600 uppercase tracking-wide">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-6 text-slate-500">{item.unit}</td>
                    <td className="p-6 text-right">
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors p-2"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CatalogView;