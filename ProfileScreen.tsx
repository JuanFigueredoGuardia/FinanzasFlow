import React from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { logout } from '../lib/firebase';
import { UserCircle, Shield, BellRing, LogOut, ChevronRight, TrendingUp } from 'lucide-react';

export const ProfileScreen: React.FC = () => {
  const { user } = useAuth();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto space-y-8">
      <section className="relative space-y-4">
        <div className="flex flex-col items-start">
          <span className="text-[0.6875rem] uppercase tracking-[0.05em] font-bold text-primary mb-1">MI CUENTA PRESTIGE</span>
          <h1 className="text-4xl font-bold tracking-tight text-on-surface">{user?.displayName || 'Usuario'}</h1>
          <p className="text-on-surface-variant text-sm mt-1">Miembro desde Abril 2026</p>
        </div>
        <div className="glass-card p-6 border border-white/5 flex items-center justify-between overflow-hidden relative">
          <div className="z-10">
            <p className="text-[0.6875rem] uppercase tracking-[0.05em] font-bold text-on-surface-variant">Patrimonio Neto</p>
            <p className="text-3xl font-medium tracking-tighter text-secondary mt-1">$42,850.00</p>
          </div>
          <div className="absolute -right-4 -top-4 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
          <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-secondary/10 rounded-full blur-2xl"></div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card p-6 flex flex-col justify-between aspect-square md:aspect-auto">
          <div>
            <h2 className="text-lg font-medium tracking-tight text-on-surface">Resumen de Ahorro Mensual</h2>
            <p className="text-xs text-on-surface-variant mt-1 italic">Meta: $5,000.00</p>
          </div>
          <div className="relative py-8 flex flex-col items-center justify-center">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle className="text-surface-container" cx="64" cy="64" fill="transparent" r="58" stroke="currentColor" strokeWidth="8"></circle>
                <circle className="text-secondary" cx="64" cy="64" fill="transparent" r="58" stroke="currentColor" strokeDasharray="364.4" strokeDashoffset="91" strokeWidth="8"></circle>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-on-surface">75%</span>
                <span className="text-[10px] text-secondary font-bold uppercase">Logrado</span>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <span className="text-[10px] text-on-surface-variant font-bold uppercase">Actual</span>
              <span className="text-xl font-medium text-secondary">$3,750.00</span>
            </div>
            <div className="h-1 w-full bg-surface-container rounded-full overflow-hidden">
              <div className="h-full bg-secondary w-3/4 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass-card p-5">
            <TrendingUp className="text-secondary mb-2" size={20} />
            <p className="text-[0.6875rem] uppercase tracking-[0.05em] font-bold text-on-surface-variant">Tasa de Ahorro</p>
            <p className="text-lg font-medium mt-1">+12.4%</p>
            <p className="text-xs text-on-surface-variant">Comparado con mes anterior</p>
          </div>
          <div className="glass-card p-5">
            <Shield className="text-primary mb-2" size={20} />
            <p className="text-[0.6875rem] uppercase tracking-[0.05em] font-bold text-on-surface-variant">Seguridad y Bóveda</p>
            <p className="text-lg font-medium mt-1">Nivel Alto</p>
            <p className="text-xs text-primary">Biometría Activa</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-[0.05em] text-on-surface-variant px-2">Configuración</h3>
        <div className="glass-card rounded-[2rem] overflow-hidden">
          <SettingsLink icon={<UserCircle size={20}/>} title="Gestión de Perfil" desc="Nombre, Correo y Preferencias" color="primary" />
          <SettingsLink icon={<Shield size={20}/>} title="Seguridad y Bóveda" desc="2FA, Biometría y Sesiones" color="tertiary" border />
          <SettingsLink icon={<BellRing size={20}/>} title="Alertas de Gasto" desc="Push, Email y Límites diarios" color="secondary" border />
        </div>
        <button 
          onClick={() => logout()}
          className="w-full py-4 text-error font-medium text-sm flex items-center justify-center gap-2 hover:bg-error/5 rounded-xl transition-colors"
        >
          <LogOut size={18} />
          Cerrar Sesión
        </button>
      </section>
    </motion.div>
  );
};

const SettingsLink = ({ icon, title, desc, color, border }: any) => (
  <button className={`flex items-center justify-between p-5 hover:bg-white/5 transition-colors group w-full ${border ? 'border-t border-white/5' : ''}`}>
    <div className="flex items-center gap-4 text-left">
      <div className={`w-10 h-10 rounded-xl bg-${color}/10 flex items-center justify-center text-${color}`}>
        {icon}
      </div>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-xs text-on-surface-variant">{desc}</p>
      </div>
    </div>
    <ChevronRight className="text-on-surface-variant group-hover:translate-x-1 transition-transform" size={20} />
  </button>
);
