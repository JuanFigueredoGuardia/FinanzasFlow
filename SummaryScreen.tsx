import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, Wallet, BarChart3, Bolt, Wifi, Home, FileText, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { collection, query, where, getDocs, orderBy, limit, deleteDoc, doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Transaction, Subscription } from '../types';
import { format } from 'date-fns';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export const SummaryScreen: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    
    // Using snapshot for real-time updates including deletions
    const q = query(
      collection(db, 'expenses'),
      where('userId', '==', user.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      setTransactions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
      setLoading(false);
    });

    const subsQuery = query(collection(db, 'subscriptions'), where('userId', '==', user.uid));
    getDocs(subsQuery).then(snap => {
      setSubscriptions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subscription)));
    });

    return unsubscribe;
  }, [user]);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const totalBalance = totalIncome - totalExpenses;

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta transacción?')) return;
    try {
      await deleteDoc(doc(db, 'expenses', id));
    } catch (e) {
      console.error("Error deleting document: ", e);
    }
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('FinanzaFlow - Resumen Financiero', 14, 22);
    doc.setFontSize(10);
    doc.text(`Generado el: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 14, 30);
    
    doc.text(`Balance Total: $${totalBalance.toFixed(2)}`, 14, 40);
    doc.text(`Ingresos Totales: $${totalIncome.toFixed(2)}`, 14, 45);
    doc.text(`Egresos Totales: $${totalExpenses.toFixed(2)}`, 14, 50);

    const tableData = transactions.map(t => [
      t.date,
      t.name,
      t.category,
      t.type === 'income' ? 'Ingreso' : 'Egreso',
      `$${t.amount.toFixed(2)}`
    ]);

    doc.autoTable({
      startY: 60,
      head: [['Fecha', 'Descripción', 'Categoría', 'Tipo', 'Monto']],
      body: tableData,
    });

    doc.save(`FinanzaFlow_Resumen_${format(new Date(), 'yyyyMMdd')}.pdf`);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Header Actions */}
      <div className="flex justify-end gap-3">
        <button 
          onClick={exportToPDF}
          className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-primary/20 transition-all border border-primary/20"
        >
          <FileText size={16} />
          Exportar PDF
        </button>
      </div>

      {/* Balance Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-8">
          <label className="text-[0.6875rem] font-bold uppercase tracking-[0.05em] text-on-surface-variant mb-2 block">Patrimonio Neto</label>
          <div className="glass-card p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] rounded-full -mr-20 -mt-20"></div>
            <div className="relative z-10">
              <div className="flex items-baseline gap-2">
                <span className="text-primary text-2xl font-light">$</span>
                <h2 className="text-5xl md:text-7xl font-medium tracking-tight text-on-surface">
                  {totalBalance.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </h2>
              </div>
              <div className="mt-6 flex gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                    <ArrowUpRight size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-on-surface-variant uppercase">Ingresos</p>
                    <p className="font-bold text-secondary">${totalIncome.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <ArrowDownRight size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-on-surface-variant uppercase">Egresos</p>
                    <p className="font-bold text-primary">${totalExpenses.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-4 space-y-4">
          <div className="glass-card p-6 border border-outline-variant/5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[0.6875rem] font-bold uppercase tracking-[0.05em] text-on-surface-variant">Ahorro Mensual</p>
                <p className="text-2xl font-semibold mt-1">${(totalIncome * 0.2).toLocaleString()}</p>
              </div>
              <Wallet className="text-secondary" size={24} />
            </div>
          </div>
          <div className="glass-card p-6 border border-outline-variant/5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[0.6875rem] font-bold uppercase tracking-[0.05em] text-on-surface-variant">Inversiones</p>
                <p className="text-2xl font-semibold mt-1">${(totalIncome * 0.1).toLocaleString()}</p>
              </div>
              <BarChart3 className="text-primary" size={24} />
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid: Recent Transactions */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-8 flex flex-col">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-xl font-medium tracking-tight">Transacciones Recientes</h3>
            <span className="text-xs text-on-surface-variant font-bold uppercase">Historial</span>
          </div>
          <div className="space-y-4">
            <AnimatePresence>
              {transactions.slice(0, 5).map((t) => (
                <motion.div 
                  key={t.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex items-center justify-between p-4 hover:bg-surface-container-high/40 rounded-2xl transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.type === 'income' ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'}`}>
                      {t.type === 'income' ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{t.name}</p>
                      <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">{t.category} · {t.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className={`font-bold ${t.type === 'income' ? 'text-secondary' : 'text-on-surface'}`}>
                      {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                    </p>
                    <button 
                      onClick={() => handleDelete(t.id)}
                      className="opacity-0 group-hover:opacity-100 p-2 text-error hover:bg-error/10 rounded-lg transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="glass-card p-8">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-medium tracking-tight">Vencimientos</h3>
          </div>
          <div className="space-y-6">
            <BillItem icon={<Bolt size={20}/>} title="Luz (Servicio de Energía)" date="15 OCT" status="Pendiente" amount="$42,50" color="primary" />
            <BillItem icon={<Wifi size={20}/>} title="Recarga Celular" date="18 OCT" status="En 3 días" amount="$29,99" color="tertiary" />
            <BillItem icon={<Home size={20}/>} title="Seguro Hogar" date="22 OCT" status="Próximo" amount="$115,00" color="secondary" />
            <button className="w-full mt-4 py-3 rounded-xl bg-surface-container-high text-primary text-[11px] font-bold uppercase tracking-[0.1em] hover:bg-surface-container-high/80 transition-colors">
              Ver Calendario Completo
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
};

const BillItem = ({ icon, title, date, status, amount, color }: any) => (
  <div className="flex items-center gap-4">
    <div className={`w-12 h-12 rounded-2xl bg-${color}/10 flex items-center justify-center text-${color}`}>
      {icon}
    </div>
    <div className="flex-1">
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">{date} · {status}</p>
    </div>
    <div className="text-right">
      <p className="text-sm font-bold">{amount}</p>
    </div>
  </div>
);

const SubCard = ({ initial, name, price, color = "" }: any) => (
  <div className="glass-card rounded-[1.5rem] p-5 group cursor-pointer transition-all hover:scale-[1.02]">
    <div className="flex items-center gap-4">
      <div className={`w-10 h-10 bg-on-surface-variant/10 rounded-xl flex items-center justify-center text-xl font-black italic ${color}`}>
        {initial}
      </div>
      <div>
        <p className="font-medium text-sm">{name}</p>
        <p className="text-xs text-on-surface-variant">{price}</p>
      </div>
    </div>
  </div>
);
