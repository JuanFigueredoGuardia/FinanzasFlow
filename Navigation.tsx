import React from 'react';
import { LayoutGrid, Youtube, PlusCircle, User } from 'lucide-react';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'resumen', label: 'Resumen', icon: LayoutGrid },
    { id: 'suscripciones', label: 'Suscripciones', icon: Youtube },
    { id: 'añadir', label: 'Añadir', icon: PlusCircle },
    { id: 'perfil', label: 'Perfil', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full h-20 flex justify-around items-center px-4 pb-safe bg-surface-container/60 backdrop-blur-2xl z-50 rounded-t-[2rem] shadow-[0_-8px_40px_rgba(216,185,255,0.06)]">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center transition-all active:scale-90 duration-300 ease-out px-4 py-1 rounded-2xl ${
              isActive ? 'text-primary bg-primary/10' : 'text-on-surface-variant hover:text-secondary'
            }`}
          >
            <Icon size={isActive ? 28 : 24} />
            <span className="text-[10px] uppercase tracking-[0.05em] font-bold mt-1">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
