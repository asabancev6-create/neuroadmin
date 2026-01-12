
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { UserProfile, NetworkState } from '../types';
import { formatHashrate, formatDifficulty, getXPForLevel } from '../utils/blockchain';
import { useLanguage } from '../contexts/LanguageContext';

interface MiningViewProps {
  user: UserProfile;
  network: NetworkState;
  onTap: () => void;
  onOpenWallet: () => void;
  onOpenSettings: () => void;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  value: number;
}

export const MiningView: React.FC<MiningViewProps> = ({ user, network, onTap, onOpenWallet, onOpenSettings }) => {
  const { t } = useLanguage();
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isPressed, setIsPressed] = useState(false);
  const reactorRef = useRef<HTMLDivElement>(null);

  const currentPrice = network.totalMined > 0 
    ? (network.liquidityPoolTON / network.totalMined) 
    : 0;
  const userBalanceInTon = user.balanceNRC * currentPrice;

  const currentLevelXP = getXPForLevel(user.level);
  const nextLevelXP = getXPForLevel(user.level + 1);
  const xpNeeded = nextLevelXP - currentLevelXP;
  const xpProgress = (user.xp || 0) - currentLevelXP;
  const levelPercent = Math.min(100, Math.max(0, (xpProgress / xpNeeded) * 100));

  const handleInteraction = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (user.energy <= 0) return;
    onTap(); // This will now trigger the background flash via App.tsx
    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 120);
    if (navigator.vibrate) navigator.vibrate(15);

    const rect = reactorRef.current?.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    if (rect) {
      const newParticle: Particle = {
        id: Date.now() + Math.random(),
        x: clientX - rect.left,
        y: clientY - rect.top,
        value: user.hashRateClick
      };
      setParticles(prev => [...prev, newParticle]);
      setTimeout(() => setParticles(prev => prev.filter(p => p.id !== newParticle.id)), 1000);
    }
  };

  useEffect(() => {
    const preventDefault = (e: Event) => e.preventDefault();
    const element = reactorRef.current;
    if (element) {
      element.addEventListener('touchstart', preventDefault, { passive: false });
      element.addEventListener('touchmove', preventDefault, { passive: false });
    }
    return () => { 
      if (element) {
        element.removeEventListener('touchstart', preventDefault);
        element.removeEventListener('touchmove', preventDefault);
      }
    };
  }, []);

  const progressPercent = Math.min(100, (network.currentBlockProgress / Math.max(1, network.difficulty)) * 100);

  const getStatusLevel = () => {
    if (user.balanceNRC > 100000) return { label: "DIAMOND", color: "text-cyan-300" };
    if (user.balanceNRC > 10000) return { label: "PLATINUM", color: "text-slate-200" };
    if (user.balanceNRC > 1000) return { label: "GOLD", color: "text-amber-400" };
    return { label: "MEMBER", color: "text-slate-400" };
  };
  const status = getStatusLevel();

  return (
    <div className="flex flex-col h-full w-full relative px-6 pt-8 pb-32 max-w-md mx-auto select-none overflow-hidden justify-between">
      
      <div className="shrink-0 z-30">
        <div className="glass-premium rounded-2xl p-3 flex items-center justify-between shadow-lg">
           <button onClick={onOpenSettings} className="flex items-center gap-3 group">
              <div className="relative">
                 <div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-amber-400 to-slate-800">
                    <div className="w-full h-full rounded-full bg-black overflow-hidden relative">
                       {user.photoUrl ? <img src={user.photoUrl} alt="User" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-slate-900 flex items-center justify-center text-[10px] font-bold text-white">{user.username.slice(0, 2).toUpperCase()}</div>}
                    </div>
                 </div>
                 <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-black rounded-full flex items-center justify-center"><div className="w-2.5 h-2.5 bg-emerald-500 rounded-full border border-black animate-pulse"></div></div>
              </div>
              <div className="flex flex-col w-24">
                 <span className="text-sm font-bold text-white tracking-wide truncate">{user.username}</span>
                 <div className="flex items-center gap-1"><span className={`text-[9px] font-mono font-bold tracking-widest ${status.color}`}>LVL {user.level}</span></div>
                 <div className="w-full h-1 bg-slate-800 rounded-full mt-1 overflow-hidden"><div className="h-full bg-amber-500 rounded-full transition-all duration-300" style={{ width: `${levelPercent}%` }}></div></div>
              </div>
           </button>
           <button onClick={onOpenWallet} className="px-4 py-2 bg-gradient-to-r from-amber-500/10 to-amber-500/5 border border-amber-500/20 rounded-xl flex items-center gap-2 hover:bg-amber-500/20 transition-all active:scale-95"><span className="text-amber-400 text-xs font-bold tracking-wider">WALLET</span><div className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_5px_#fbbf24]"></div></button>
        </div>
      </div>
      
      <div className="flex-1 flex flex-col items-center justify-center relative z-20 -mt-4">
        <div className="flex flex-col items-center mb-10 transform transition-all duration-500">
          <span className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.4em] mb-2 opacity-70">Current Balance</span>
          <div className="flex items-baseline gap-1">
             <span className="text-4xl font-display font-semibold text-gradient-cyan tracking-tight drop-shadow-2xl">{Math.floor(user.balanceNRC).toLocaleString()}</span>
             <span className="text-lg font-medium text-slate-500 mb-1">.{(user.balanceNRC % 1).toFixed(2).split('.')[1]}</span>
          </div>
          <div className="mt-2 px-3 py-1 bg-white/5 rounded-full border border-white/5 backdrop-blur-md"><span className="text-xs font-mono font-medium text-cyan-400 tracking-wider">≈ {userBalanceInTon.toFixed(6)} TON</span></div>
        </div>

        <div className="relative w-64 h-64 flex items-center justify-center group perspective-[1000px]">
           <div ref={reactorRef} onTouchStart={handleInteraction} onMouseDown={handleInteraction} className={`relative w-full h-full rounded-full cursor-pointer transition-transform duration-150 ease-out ${isPressed ? 'scale-95' : 'scale-100 hover:scale-[1.02]'}`}>
              <div className="absolute inset-0 rounded-full bg-cyan-500/10 blur-3xl opacity-60 animate-[pulse-glow_4s_ease-in-out_infinite]"></div>
              <div className="absolute inset-2 rounded-full border border-white/10 bg-gradient-to-b from-slate-800 to-black shadow-2xl"></div>
              <div className="absolute inset-4 rounded-full border border-dashed border-slate-600/30 animate-[spin-slow_20s_linear_infinite]"></div>
              <div className="absolute inset-6 rounded-full border border-dashed border-cyan-500/10 animate-[spin-slow_12s_linear_infinite_reverse]"></div>
              <div className="absolute inset-8 rounded-full border border-dotted border-slate-800/50 animate-[spin-slow_30s_linear_infinite]"></div>
              <div className="absolute inset-8 rounded-full bg-black border border-slate-800 shadow-[inset_0_0_30px_rgba(0,0,0,1)] overflow-hidden flex items-center justify-center">
                 <div className={`absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-900/40 via-black to-black transition-opacity duration-200 ${isPressed ? 'opacity-80' : 'opacity-40'}`}></div>
                 <div className={`w-20 h-20 rounded-full bg-gradient-to-tr from-slate-800 to-slate-900 border border-white/10 shadow-lg flex items-center justify-center transition-all duration-150 relative z-10 ${isPressed ? 'shadow-[0_0_20px_rgba(34,211,238,0.4)] border-cyan-500/50' : ''}`}>
                    <svg className="w-8 h-8 text-cyan-500 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                 </div>
              </div>
              {particles.map(p => (<div key={p.id} className="absolute pointer-events-none text-xl font-bold text-amber-300 drop-shadow-md animate-[float-up_1s_ease-out_forwards] z-50 font-display" style={{ left: p.x, top: p.y }}>+{p.value}</div>))}
           </div>
        </div>
      </div>

      <div className="shrink-0 z-20">
         <div className="mb-4 px-2">
            <div className="flex justify-between items-end mb-2">
               <span className={`text-[10px] font-bold uppercase tracking-widest ${network.blockHeight === 1 ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`}>{network.blockHeight === 1 ? t('mining_genesis_block') : `${t('mining_block')} ${network.blockHeight}`}</span>
               <div className="flex flex-col items-end">
                   <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">{t('mining_difficulty')}</span>
                   <span className="text-xs font-mono font-bold text-cyan-500 shadow-cyan-glow">{formatDifficulty(network.currentBlockProgress)} / {formatDifficulty(network.difficulty)}</span>
               </div>
            </div>
            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5"><div className="h-full bg-gradient-to-r from-cyan-600 to-blue-600 shadow-[0_0_10px_#0891b2]" style={{ width: `${progressPercent}%` }}></div></div>
         </div>

         <div className="grid grid-cols-2 gap-3">
             <div className="glass-premium rounded-xl p-3 flex flex-col justify-between relative overflow-hidden group h-full">
                <div className="flex justify-between items-center"><span className="text-[9px] text-amber-500/80 font-bold uppercase tracking-wider">ENERGY</span><div className="flex items-baseline gap-1"><span className="text-lg font-bold text-white font-mono">{Math.floor(user.energy)}</span><span className="text-[10px] text-slate-400">/ {user.maxEnergy}</span></div></div>
                <div className="w-full h-2 bg-slate-800/50 rounded-full mt-2 overflow-hidden border border-black/20"><div className={`h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300 ease-out ${user.energy === user.maxEnergy ? 'animate-pulse-bright' : ''}`} style={{width: `${(user.energy / user.maxEnergy) * 100}%`}}></div></div>
             </div>
             <div className="glass-premium rounded-xl p-3 flex flex-col items-center justify-center relative overflow-hidden group"><div className="absolute inset-0 bg-blue-500/5 group-hover:bg-blue-500/10 transition-colors"></div><span className="text-[9px] text-blue-500/80 font-bold uppercase tracking-wider mb-1">TOTAL HASH</span><div className="flex items-center gap-1"><span className="text-lg font-bold text-white font-mono">{formatHashrate(user.hashRatePassive + user.hashRateClick)}</span></div></div>
         </div>
      </div>
       <style>{`
          @keyframes pulse-glow { 0%, 100% { transform: scale(1); opacity: 0.6; } 50% { transform: scale(1.1); opacity: 0.8; } }
          @keyframes float-up { from { transform: translateY(0) scale(1); opacity: 1; } to { transform: translateY(-60px) scale(0.7); opacity: 0; } }
          .animate-\\[float-up_1s_ease-out_forwards\\] { animation: float-up 1s ease-out forwards; }
       `}</style>
    </div>
  );
};
