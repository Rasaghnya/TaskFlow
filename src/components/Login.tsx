import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { Button } from './ui/button';
import { motion } from 'motion/react';
import { Sparkles, Trophy, Zap, Clock } from 'lucide-react';

export function Login() {
  const { login } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-[#080808]">
      {/* Background Glows */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-amber-500/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-amber-500/5 rounded-full blur-[120px]" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center z-10 max-w-md w-full"
      >
        <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 mb-8 group transition-all hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]">
          <div className="w-10 h-10 bg-gradient-to-tr from-amber-600 to-yellow-300 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(251,191,36,0.5)]">
            <Sparkles className="w-6 h-6 text-black" />
          </div>
        </div>
        
        <h1 className="text-6xl font-bold mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-yellow-200">
          AURA TASK
        </h1>
        <p className="text-gray-500 mb-12 text-lg font-medium leading-relaxed uppercase tracking-widest text-[11px]">
          Master your time with the golden touch.<br/>Experience the next level of productivity.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-12 text-left">
          <Feature icon={<Clock className="w-4 h-4" />} text="Pomodoro Flow" />
          <Feature icon={<Trophy className="w-4 h-4" />} text="Level Up System" />
          <Feature icon={<Zap className="w-4 h-4" />} text="Instant Sync" />
          <Feature icon={<Sparkles className="w-4 h-4" />} text="Collaboration" />
        </div>

        <Button 
          onClick={login}
          className="w-full h-14 text-sm font-bold bg-amber-600 hover:bg-amber-700 text-black rounded-xl shadow-[0_0_20px_rgba(217,119,6,0.4)] transition-all active:scale-98 uppercase tracking-widest"
        >
          Begin Your Journey
        </Button>

        <p className="mt-8 text-[10px] text-gray-600 uppercase tracking-widest font-bold">
          Secure Login with Google
        </p>
      </motion.div>
    </div>
  );
}

function Feature({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-2xl bg-black/40 border border-white/5 transition-colors hover:border-amber-500/20">
      <div className="text-amber-500 bg-amber-500/10 p-2 rounded-lg">{icon}</div>
      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{text}</span>
    </div>
  );
}
