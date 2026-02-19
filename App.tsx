import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import CatalogView from './components/CatalogView';
import SuppliersView from './components/SuppliersView';
import AIMappingView from './components/AIMappingView';
import PriceMatrixView from './components/PriceMatrixView';
import SmartOrderView from './components/SmartOrderView';
import DashboardView from './components/DashboardView';
import { Item, Supplier, PriceEntry, NameMapping, ViewState } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  
  // Persistent State
  const [items, setItems] = useState<Item[]>(() => {
    const saved = localStorage.getItem('comprapro_items');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem('comprapro_suppliers');
    return saved ? JSON.parse(saved) : [];
  });

  const [prices, setPrices] = useState<PriceEntry[]>(() => {
    const saved = localStorage.getItem('comprapro_prices');
    return saved ? JSON.parse(saved) : [];
  });

  const [mappings, setMappings] = useState<NameMapping[]>(() => {
    const saved = localStorage.getItem('comprapro_mappings');
    return saved ? JSON.parse(saved) : [];
  });

  // Persist on change
  useEffect(() => localStorage.setItem('comprapro_items', JSON.stringify(items)), [items]);
  useEffect(() => localStorage.setItem('comprapro_suppliers', JSON.stringify(suppliers)), [suppliers]);
  useEffect(() => localStorage.setItem('comprapro_prices', JSON.stringify(prices)), [prices]);
  useEffect(() => localStorage.setItem('comprapro_mappings', JSON.stringify(mappings)), [mappings]);

  const renderView = () => {
    switch(currentView) {
      case 'dashboard':
        return <DashboardView items={items} suppliers={suppliers} prices={prices} />;
      case 'catalog':
        return <CatalogView items={items} setItems={setItems} />;
      case 'suppliers':
        return <SuppliersView suppliers={suppliers} setSuppliers={setSuppliers} />;
      case 'mapping':
        return <AIMappingView 
          items={items} 
          suppliers={suppliers} 
          setPrices={setPrices} 
          mappings={mappings} 
          setMappings={setMappings} 
        />;
      case 'matrix':
        return <PriceMatrixView items={items} suppliers={suppliers} prices={prices} />;
      case 'order':
        return <SmartOrderView items={items} suppliers={suppliers} prices={prices} />;
      case 'audit':
        // Reuse Dashboard for simplicity in demo or create separate view
        return <DashboardView items={items} suppliers={suppliers} prices={prices} />;
      default:
        return <DashboardView items={items} suppliers={suppliers} prices={prices} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f1f5f9]">
      <Sidebar currentView={currentView} setView={setCurrentView} />
      <main className="flex-1 ml-64 p-8 transition-all duration-300">
        <div className="max-w-7xl mx-auto">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
