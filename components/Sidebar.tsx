import React from 'react';
import { ViewState } from '../types';
import { 
  LayoutDashboard, 
  BookOpen, 
  Truck, 
  BrainCircuit, 
  Table2, 
  ShoppingCart, 
  FileSearch 
} from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const menuItems: { id: ViewState; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Resumen', icon: <LayoutDashboard size={20} /> },
    { id: 'catalog', label: 'Catálogo Maestro', icon: <BookOpen size={20} /> },
    { id: 'suppliers', label: 'Proveedores', icon: <Truck size={20} /> },
    { id: 'mapping', label: 'Mapeo IA', icon: <BrainCircuit size={20} /> },
    { id: 'matrix', label: 'Matriz Precios', icon: <Table2 size={20} /> },
    { id: 'order', label: 'Optimizar Pedido', icon: <ShoppingCart size={20} /> },
    { id: 'audit', label: 'Auditoría IA', icon: <FileSearch size={20} /> },
  ];

  return (
    <aside className="w-64 bg-slate-850 text-slate-300 flex flex-col h-screen fixed left-0 top-0 shadow-xl z-50">
      <div className="p-8 pb-4">
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <span className="text-indigo-500">⚡</span> CompraPro
        </h1>
        <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-semibold">Procurement AI</p>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
              currentView === item.id 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' 
                : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className={`${currentView === item.id ? 'text-white' : 'text-slate-400 group-hover:text-white'}`}>
              {item.icon}
            </span>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-slate-800">
        <div className="bg-slate-800 rounded-lg p-3 text-xs text-slate-400">
          <p className="mb-1 font-semibold text-slate-300">Gemini Active</p>
          <div className="w-full bg-slate-700 h-1 rounded-full overflow-hidden">
             <div className="bg-emerald-500 w-full h-full animate-pulse"></div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
