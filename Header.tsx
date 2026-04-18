import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Bell } from 'lucide-react';

export const Header: React.FC = () => {
  const { user } = useAuth();

  return (
    <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-outline-variant/10">
      <div className="flex justify-between items-center px-6 h-16 w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-outline-variant/20">
            <img 
              alt="User" 
              className="w-full h-full object-cover" 
              src={user?.photoURL || "https://picsum.photos/seed/user/100/100"} 
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="font-black text-xl tracking-tighter text-primary">FinanzaFlow</span>
        </div>
        <button className="text-primary hover:opacity-80 transition-opacity active:scale-95 duration-200">
          <Bell size={24} />
        </button>
      </div>
    </header>
  );
};
