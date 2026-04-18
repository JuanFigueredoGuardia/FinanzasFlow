import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, where, onSnapshot, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Subscription } from '../types';
import { PlayCircle, Music, Brush, Dumbbell, MoreHorizontal, Plus, Trash2 } from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';

export const SubscriptionsScreen: React.FC = () => {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'subscriptions'), where('userId', '==', user.uid), orderBy('nextPaymentDate', 'asc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      setSubscriptions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subscription)));
      setLoading(false);
    });
    return unsubscribe;
  }, [user]);

  const totalMonthly = subscriptions.reduce((acc, sub) => {
    return acc + (sub.billingCycle === 'monthly' ? sub.amount : sub.amount / 12);
  }, 0);

  const handleDeleteSub = async (id: string, name: string) => {
    if (!window.confirm(`¿Quieres cancelar y eliminar la suscripción a ${name}?`)) return;
    try {
      await deleteDoc(doc(db, 'subscriptions', id));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
      <section>
        <div className="flex flex-col items-start gap-1">
          <span className="text-[0.6875rem] uppercase tracking-[0.05em] font-bold text-primary">GESTIÓN DE FLUJO</span>
          <h2 className="text-[1.75rem] font-medium tracking-tight text-on-surface">Suscripciones</h2>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 glass-card p-8 flex flex-col justify-between min-h-[180px]">
            <span className="text-[0.6875rem] uppercase tracking-[0.05em] font-bold text-on-surface-variant">COSTO MENSUAL TOTAL</span>
            <div className="flex items-baseline gap-2">
              <span className="text-primary font-light text-[3.5rem] leading-none tracking-tighter">€{Math.floor(totalMonthly)}</span>
              <span className="text-primary-container font-medium text-xl">,{(totalMonthly % 1).toFixed(2).split('.')[1]}</span>
            </div>
            <div className="flex items-center gap-2 mt-4 text-on-surface-variant text-sm">
              <span className="text-secondary font-bold">4% más</span> que el mes pasado
            </div>
          </div>
          <div className="glass-card p-8 flex flex-col justify-center items-center text-center bg-primary/5">
            <span className="text-primary text-4xl mb-2">✦</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary-fixed mb-1">OPTIMIZACIÓN</span>
            <p className="text-on-surface-variant text-sm px-4">Puedes ahorrar €15 cancelando suscripciones inactivas</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex justify-between items-center mb-6 px-2">
          <h3 className="text-lg font-medium text-on-surface">Próximos Vencimientos</h3>
          <span className="text-primary text-sm font-medium hover:underline cursor-pointer">Ver todas</span>
        </div>

        <div className="space-y-4">
          <AnimatePresence>
            {subscriptions.length > 0 ? subscriptions.map((sub) => (
               <SubscriptionItem key={sub.id} sub={sub} onDelete={() => handleDeleteSub(sub.id, sub.name)} />
            )) : (
              <div className="text-center py-10 text-on-surface-variant">No hay suscripciones registradas.</div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <div className="flex flex-wrap gap-3 mt-12 px-2">
        <CategoryChip color="primary" label="Entretenimiento" />
        <CategoryChip color="secondary" label="Salud & Gym" />
        <CategoryChip color="tertiary" label="Software" />
      </div>

      <button className="fixed right-6 bottom-24 w-14 h-14 bg-gradient-to-tr from-primary to-primary-container rounded-2xl shadow-lg flex items-center justify-center text-on-surface active:scale-95 transition-transform duration-200 z-40">
        <Plus size={28} />
      </button>
    </motion.div>
  );
};

const SubscriptionItem: React.FC<{ sub: Subscription; onDelete: () => void }> = ({ sub, onDelete }) => {
  const daysLeft = differenceInDays(parseISO(sub.nextPaymentDate), new Date());
  
  const getIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('netflix') || n.includes('disney') || n.includes('hbo')) return <PlayCircle className="text-primary" />;
    if (n.includes('spotify') || n.includes('music')) return <Music className="text-secondary" />;
    if (n.includes('adobe') || n.includes('design')) return <Brush className="text-tertiary" />;
    if (n.includes('gym') ) return <Dumbbell className="text-primary" />;
    return <MoreHorizontal className="text-on-surface-variant" />;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass-card p-5 border border-outline-variant/5 flex items-center justify-between hover:bg-surface-container-high/40 transition-all duration-300 group cursor-pointer"
    >
      <div className="flex items-center gap-5">
        <div className="w-14 h-14 rounded-2xl bg-surface-container-high flex items-center justify-center border border-outline-variant/10 group-hover:scale-105 transition-transform">
          {getIcon(sub.name)}
        </div>
        <div>
          <h4 className="text-on-surface font-medium text-lg">{sub.name}</h4>
          <span className="text-[0.6875rem] uppercase tracking-[0.05em] font-bold text-on-surface-variant">
            PRÓXIMO PAGO: {format(parseISO(sub.nextPaymentDate), 'dd MMM')} {daysLeft >= 0 ? `· EN ${daysLeft} DÍAS` : ''}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="text-right">
          <div className="text-primary font-semibold text-lg">€{sub.amount.toFixed(2)}</div>
          <div className="text-[10px] text-on-surface-variant uppercase tracking-wider font-bold">{sub.planName || 'PLAN ESTÁNDAR'}</div>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-2 text-error hover:bg-error/10 rounded-lg transition-all"
        >
          <Trash2 size={20} />
        </button>
      </div>
    </motion.div>
  );
}

const CategoryChip = ({ color, label }: any) => (
  <div className={`px-6 py-3 rounded-2xl bg-${color}/10 border border-${color}/20 flex items-center gap-2`}>
    <div className={`w-2 h-2 rounded-full bg-${color}`}></div>
    <span className={`text-sm font-medium text-${color}`}>{label}</span>
  </div>
);
