
import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, NetworkState } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface CasinoViewProps {
  user: UserProfile;
  network: NetworkState;
  onAction: (action: { type: string, payload: any }) => void; // Central action emitter
}

const SYMBOLS = ['🍒', '🍋', '🍇', '💎', '7️⃣', '🧠'];
const BET_AMOUNTS = [10, 50, 100, 500];
const LOTTERY_PRICES = [100, 500, 1000];
type GameMode = 'SLOTS' | 'LOTTERY';

export const CasinoView: React.FC<CasinoViewProps> = ({ user, network, onAction }) => {
  const { t } = useLanguage();
  const [gameMode, setGameMode] = useState<GameMode>('SLOTS');
  
  const [reels, setReels] = useState<string[]>(['7️⃣', '7️⃣', '7️⃣']);
  const [spinning, setSpinning] = useState(false);
  const [betIndex, setBetIndex] = useState(0);
  const [isTurbo, setIsTurbo] = useState(false);
  
  const [lotteryPriceIndex, setLotteryPriceIndex] = useState(0);
  const [scratchGrid, setScratchGrid] = useState<string[]>(Array(3).fill('?'));
  const [isScratching, setIsScratching] = useState(false);
  
  const [winAmount, setWinAmount] = useState<number | null>(null);
  const [jackpotEffect, setJackpotEffect] = useState(false);
  const [currency, setCurrency] = useState<'NRC' | 'TON'>('NRC');

  const currentBet = BET_AMOUNTS[betIndex];
  const currentLotteryPrice = LOTTERY_PRICES[lotteryPriceIndex];
  const currentBalance = currency === 'NRC' ? user.balanceNRC : user.balanceTON;

  const primaryBtnClass = currency === 'NRC' ? 'btn-glass-pink' : 'btn-glass-cyan';
  const accentText = currency === 'NRC' ? 'text-fuchsia-400' : 'text-cyan-400';
  const accentBorder = currency === 'NRC' ? 'border-fuchsia-500' : 'border-cyan-500';

  const handleSpin = () => {
    if (spinning || currentBalance < currentBet) return;
    
    navigator.vibrate?.(50);
    setSpinning(true);
    setWinAmount(null);
    setJackpotEffect(false);

    // Tell the server we want to spin
    onAction({
      type: 'SPIN_SLOT',
      payload: { bet: currentBet, currency }
    });

    // Client-side animation
    const duration = isTurbo ? 100 : 1500;
    setTimeout(() => {
        // Here we'd ideally wait for a server response with the final reels
        // For now, we'll just stop spinning. The user's balance will update via props.
        setSpinning(false);
    }, duration);
  };

  const handleBuyTicket = () => {
    // Logic for lottery would be similarly refactored
  };


  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto px-4 pt-2 pb-32">
      
      {/* --- TOP SECTION (Fixed Height) --- */}
      <div className="shrink-0">
        <div className="mb-4 bg-gradient-to-r from-fuchsia-900 to-purple-900 rounded-2xl p-0.5 shadow-[0_0_20px_rgba(232,121,249,0.4)] animate-pulse">
           <div className="bg-black/80 rounded-2xl p-2 flex flex-col items-center justify-center relative overflow-hidden">
               <span className="text-[9px] font-bold text-fuchsia-400 uppercase tracking-[0.3em] z-10">GRAND JACKPOT</span>
               <div className="text-2xl font-black text-white tracking-tighter drop-shadow-[0_0_10px_rgba(255,255,255,0.8)] z-10 font-display">
                  {Math.floor(network.casinoJackpot).toLocaleString()} NRC
               </div>
           </div>
        </div>
        <div className="flex justify-between items-center mb-4 z-10">
          <div>
             <h2 className={`text-xl font-display font-black italic uppercase tracking-wider ${accentText} drop-shadow-lg`}>{t('casino_title')}</h2>
             <p className="text-[10px] text-slate-400 font-bold tracking-[0.2em]">{t('casino_subtitle')}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
              <div className="bg-slate-900/80 p-1 rounded-xl border border-white/10 flex gap-1 shadow-inner">
                 <button onClick={() => !spinning && setCurrency('NRC')} className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all active:scale-95 ${currency === 'NRC' ? 'bg-fuchsia-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}>{/* Simplified for consistency */}NRC</button>
                 <button onClick={() => !spinning && setCurrency('TON')} className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all active:scale-95 ${currency === 'TON' ? 'bg-cyan-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}>{/* Simplified */}TON</button>
              </div>
              <div className="bg-slate-900/90 border border-white/10 rounded-xl px-3 py-1.5 text-right shadow-xl">
                <span className="text-lg font-display font-bold text-white tracking-wide">{currentBalance.toLocaleString()}</span>
                <span className={`text-[9px] font-bold ${accentText} ml-1`}>{currency}</span>
              </div>
          </div>
        </div>
        <div className="flex gap-2 mb-4 px-2">
          <button onClick={() => setGameMode('SLOTS')} className={`flex-1 py-2 rounded-xl font-bold uppercase text-xs tracking-wider transition-all active:scale-95 ${gameMode === 'SLOTS' ? `bg-slate-700 text-white border border-white/20` : 'text-slate-500 opacity-50'}`}>{t('casino_tab_slots')}</button>
          <button onClick={() => setGameMode('LOTTERY')} className={`flex-1 py-2 rounded-xl font-bold uppercase text-xs tracking-wider transition-all active:scale-95 ${gameMode === 'LOTTERY' ? `bg-slate-700 text-white border border-white/20` : 'text-slate-500 opacity-50'}`}>{t('casino_tab_lottery')}</button>
        </div>
      </div>
      
      <div className="flex-1 flex flex-col min-h-0">
        {gameMode === 'SLOTS' && (
          <div className="flex flex-col justify-between flex-1">
            <div className="relative z-10 mx-2">
              <div className={`bg-gradient-to-b from-slate-800 to-black p-2 rounded-[2rem] border-4 border-slate-700 shadow-[0_20px_50px_rgba(0,0,0,0.8),inset_0_2px_10px_rgba(255,255,255,0.1)]`}>
                <div className="h-4 bg-black/50 rounded-t-2xl mb-1 flex justify-center items-center gap-3"><div className={`w-1.5 h-1.5 rounded-full ${spinning ? 'bg-yellow-400 animate-ping' : 'bg-red-900'}`}></div><div className="text-[8px] font-mono text-slate-600">Q-RNG V.9</div></div>
                <div className={`bg-black rounded-2xl border-2 ${accentBorder} p-1 shadow-inner overflow-hidden`}>
                  <div className="bg-slate-900 h-28 flex items-center gap-[2px] rounded-xl overflow-hidden relative">
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-20 pointer-events-none bg-[length:100%_4px,3px_100%]"></div>
                    {[0, 1, 2].map(i => ( <div key={i} className="flex-1 h-full bg-slate-950 flex items-center justify-center relative"><div className={`font-display text-4xl transition-all duration-100 z-10 ${spinning ? 'blur-sm translate-y-2 opacity-50' : 'drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]'}`}>{reels[i]}</div><div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/80 z-10"></div></div> ))}
                    <div className="absolute top-1/2 left-0 w-full h-[1px] bg-red-500/80 z-20 shadow-[0_0_5px_red]"></div>
                  </div>
                </div>
              </div>
              <div className="h-2 mx-8 bg-black/50 rounded-b-xl blur-sm"></div>
            </div>
            <div className="bg-slate-900/50 backdrop-blur-md rounded-3xl p-4 border border-white/5 mx-2 shadow-2xl mt-auto">
              <div className="flex justify-between items-center mb-4">
                <button onClick={() => setIsTurbo(!isTurbo)} className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all active:scale-95 ${isTurbo ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50 shadow-md' : 'border-slate-700 text-slate-500'}`}>{t('casino_turbo')} {isTurbo ? t('casino_on') : t('casino_off')}</button>
                <div className="flex bg-black/40 rounded-lg p-1 gap-1">{BET_AMOUNTS.map((amt, idx) => ( <button key={amt} onClick={() => setBetIndex(idx)} disabled={spinning} className={`px-3 py-1 rounded text-xs font-bold font-mono transition-all active:scale-95 ${betIndex === idx ? 'bg-white text-black shadow-md' : 'text-slate-500 hover:text-white'}`}>{amt}</button>))}</div>
              </div>
              <button onClick={handleSpin} disabled={spinning || currentBalance < currentBet} className={`btn-glass w-full py-4 rounded-2xl font-display text-2xl tracking-[0.2em] ${primaryBtnClass}`}><span className="drop-shadow-md">{currentBalance < currentBet ? t('casino_no_funds') : spinning ? '...' : t('casino_spin')}</span></button>
            </div>
          </div>
        )}
        {/* Lottery View would be implemented here */}
      </div>
    </div>
  );
};
