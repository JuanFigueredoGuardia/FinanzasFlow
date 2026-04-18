import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scan, ChevronRight, Edit3, Utensils, Car, ShoppingBag, MoreHorizontal, Send, Loader2, Bolt, Wifi, Wallet, TrendingUp } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { extractExpenseInfo } from '../lib/gemini';
import { Category } from '../types';

export const AddScreen: React.FC = () => {
  const { user } = useAuth();
  const [amount, setAmount] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Otros');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [aiText, setAiText] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!user || !amount || !name) return;

    try {
      await addDoc(collection(db, 'expenses'), {
        userId: user.uid,
        name,
        amount: parseFloat(amount),
        category,
        date,
        type,
        isRecurring: false,
        createdAt: serverTimestamp()
      });
      // Reset form or show success
      setAmount('');
      setName('');
      setAiMessage(`${type === 'income' ? 'Ingreso' : 'Egreso'} registrado con éxito!`);
      setTimeout(() => setAiMessage(null), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAiExtraction = async () => {
    if (!aiText || !user) return;
    setIsAiLoading(true);
    setAiMessage(null);
    try {
      const result = await extractExpenseInfo(aiText);
      if (result && result.amount > 0) {
        setAmount(result.amount.toString());
        setName(result.name);
        setCategory(result.category);
        setType(result.type);
        setAiMessage(`IA detectó: ${result.name} - $${result.amount} (${result.category}) - ${result.type === 'income' ? 'Ingreso' : 'Gasto'}`);
      } else {
        setAiMessage("No pude extraer la información. Intenta ser más específico.");
      }
    } catch (e) {
      setAiMessage("Error con la IA. Intenta de nuevo.");
    } finally {
      setIsAiLoading(false);
      setAiText('');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-lg mx-auto pb-10">
      <div className="mb-10">
        <span className="text-primary uppercase tracking-[0.05em] font-bold text-[10px]">Nueva Transacción</span>
        <h1 className="text-[2.5rem] font-medium tracking-tight text-on-surface leading-tight mt-1">Registrar {type === 'income' ? 'Ingreso' : 'Gasto'}</h1>
      </div>

      {/* Type Toggle */}
      <div className="flex gap-4 mb-8">
        <button 
          onClick={() => setType('expense')}
          className={`flex-1 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all border ${type === 'expense' ? 'bg-primary/10 border-primary text-primary' : 'bg-surface-container border-outline-variant/20 text-on-surface-variant'}`}
        >
          Egreso
        </button>
        <button 
          onClick={() => setType('income')}
          className={`flex-1 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all border ${type === 'income' ? 'bg-secondary/10 border-secondary text-secondary' : 'bg-surface-container border-outline-variant/20 text-on-surface-variant'}`}
        >
          Ingreso
        </button>
      </div>

      {/* AI Chat Insight Input */}
      <div className="glass-card p-6 mb-8 border border-primary/20 bg-primary/5">
        <label className="text-[10px] uppercase font-bold text-primary mb-3 block">Registro Rápido con IA</label>
        <div className="relative">
          <input 
            value={aiText}
            onChange={(e) => setAiText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAiExtraction()}
            placeholder="Ej: Cobré mi sueldo de 150000 hoy..."
            className="w-full h-14 bg-surface-container border border-outline-variant/20 rounded-xl px-4 pr-12 text-on-surface focus:border-primary transition-all outline-none"
          />
          <button 
            disabled={isAiLoading || !aiText}
            onClick={handleAiExtraction}
            className="absolute right-2 top-2 h-10 w-10 flex items-center justify-center text-primary disabled:opacity-50"
          >
            {isAiLoading ? <Loader2 className="animate-spin" /> : <Send size={20} />}
          </button>
        </div>
        <AnimatePresence>
          {aiMessage && (
            <motion.p 
              initial={{ height: 0, opacity: 0 }} 
              animate={{ height: 'auto', opacity: 1 }} 
              exit={{ height: 0, opacity: 0 }}
              className="text-xs mt-3 text-secondary font-medium"
            >
              {aiMessage}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="relative group mb-8">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-secondary opacity-20 blur group-hover:opacity-30 transition duration-1000"></div>
        <button className="relative w-full py-6 rounded-2xl bg-surface-container-high border border-outline-variant/10 flex flex-col items-center justify-center gap-3 transition-all active:scale-[0.98]">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Scan size={30} />
          </div>
          <div className="text-center">
            <p className="font-bold text-on-surface">Escanear Ticket</p>
            <p className="text-xs text-on-surface-variant font-medium">IA para lectura automática</p>
          </div>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="text-center">
          <p className="text-on-surface-variant uppercase tracking-widest text-[10px] mb-2">Importe Total</p>
          <div className="flex items-center justify-center gap-1">
            <span className={`text-3xl font-light ${type === 'income' ? 'text-secondary' : 'text-primary-container'}`}>$</span>
            <input 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-[3.5rem] font-bold text-on-surface w-full max-w-[280px] text-center p-0 placeholder:text-surface-container-high appearance-none" 
              placeholder="0.00" 
              type="number" 
              step="0.01"
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="group">
            <label className="text-on-surface-variant uppercase tracking-widest text-[10px] ml-1 mb-2 block">Título del {type === 'income' ? 'Ingreso' : 'Gasto'}</label>
            <div className="relative">
              <input 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-14 bg-surface-container/40 border border-outline-variant/15 rounded-xl px-4 text-on-surface placeholder:text-on-surface-variant/40 focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-all outline-none" 
                placeholder={type === 'income' ? "Ej. Sueldo Abril" : "Ej. Almuerzo Ejecutivo"}
                type="text" 
              />
              <Edit3 className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant/40" size={20} />
            </div>
          </div>

          <div>
            <label className="text-on-surface-variant uppercase tracking-widest text-[10px] ml-1 mb-3 block">Categoría</label>
            <div className="grid grid-cols-4 gap-3">
              {type === 'expense' ? (
                <>
                  <CategoryBtn active={category === 'Comida'} onClick={() => setCategory('Comida')} icon={<Utensils size={18}/>} label="Comida" />
                  <CategoryBtn active={category === 'Transporte'} onClick={() => setCategory('Transporte')} icon={<Car size={18}/>} label="Trasp." />
                  <CategoryBtn active={category === 'Servicios'} onClick={() => setCategory('Servicios')} icon={<Bolt size={18}/>} label="Serv." />
                  <CategoryBtn active={category === 'Recargas'} onClick={() => setCategory('Recargas')} icon={<Wifi size={18}/>} label="Recar." />
                </>
              ) : (
                <>
                  <CategoryBtn active={category === 'Sueldo'} onClick={() => setCategory('Sueldo')} icon={<Wallet size={18}/>} label="Sueldo" />
                  <CategoryBtn active={category === 'Inversión'} onClick={() => setCategory('Inversión')} icon={<TrendingUp size={18}/>} label="Invers." />
                  <CategoryBtn active={category === 'Otros'} onClick={() => setCategory('Otros')} icon={<MoreHorizontal size={18}/>} label="Otros" />
                </>
              )}
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-on-surface-variant uppercase tracking-widest text-[10px] ml-1 mb-2 block">Fecha</label>
              <input 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-12 bg-surface-container/40 border border-outline-variant/15 rounded-xl px-4 text-sm text-on-surface focus:border-primary/40 outline-none" 
                type="date" 
              />
            </div>
            <div className="flex-1">
              <label className="text-on-surface-variant uppercase tracking-widest text-[10px] ml-1 mb-2 block">Cuenta</label>
              <select className="w-full h-12 bg-surface-container/40 border border-outline-variant/15 rounded-xl px-4 text-sm text-on-surface focus:border-primary/40 outline-none appearance-none">
                <option>Tarjeta Crédito</option>
                <option>Efectivo</option>
                <option>Débito</option>
              </select>
            </div>
          </div>
        </div>

        <button 
          type="submit" 
          className="w-full h-16 bg-gradient-to-r from-primary to-primary-container text-background font-bold text-lg shadow-lg shadow-primary/10 active:scale-[0.97] transition-transform flex items-center justify-center gap-2 mt-8 rounded-2xl"
        >
          Confirmar Registro
          <ChevronRight size={24} />
        </button>
      </form>
    </motion.div>
  );
};

const CategoryBtn = ({ active, onClick, icon, label }: any) => (
  <button 
    type="button"
    onClick={onClick}
    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
      active ? 'bg-surface-container-high text-primary border-primary/20 shadow-lg' : 'bg-surface-container/20 border-outline-variant/10 text-on-surface-variant hover:border-primary/20'
    }`}
  >
    {icon}
    <span className="text-[9px] font-bold uppercase tracking-tighter">{label}</span>
  </button>
);
