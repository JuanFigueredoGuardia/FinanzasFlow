import React from 'react';
import { motion } from 'motion/react';
import { loginWithGoogle } from '../lib/firebase';

export const LoginScreen: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-12">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }}
        className="space-y-4"
      >
        <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center mx-auto blur-sm absolute -z-10 animate-pulse"></div>
        <div className="w-24 h-24 bg-primary/20 rounded-[2.5rem] flex items-center justify-center mx-auto relative z-10">
          <span className="text-primary text-5xl font-black italic">F</span>
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-primary">FinanzaFlow</h1>
        <p className="text-on-surface-variant max-w-xs mx-auto">
          Gestiona tus finanzas con la elegancia y precisión que mereces.
        </p>
      </motion.div>

      <motion.div 
        initial={{ y: 20, opacity: 0 }} 
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="w-full max-w-xs space-y-4"
      >
        <button 
          onClick={() => loginWithGoogle()}
          className="w-full h-16 bg-white text-black font-bold rounded-2xl flex items-center justify-center gap-3 active:scale-95 transition-all shadow-xl shadow-white/5"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
          Entrar con Google
        </button>
        <p className="text-[10px] text-on-surface-variant uppercase tracking-widest font-bold">Inicia sesión de forma segura</p>
      </motion.div>
    </div>
  );
};
