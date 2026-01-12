
import React, { useState, useEffect } from 'react';
import { UserProfile, Task, NetworkState } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface EarnViewProps {
  user: UserProfile;
  network: NetworkState;
  onClaimDaily: () => void;
  onCompleteTask: (taskId: string) => void;
  onGetTask: () => void;
  currentTask: Task | null;
  dailyBonusAmount: number;
  allTasks?: Task[];
}

export const EarnView: React.FC<EarnViewProps> = ({ user, network, dailyBonusAmount, onClaimDaily, onCompleteTask, allTasks = [] }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'TASKS' | 'FRIENDS'>('TASKS');
  const [claimableDaily, setClaimableDaily] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const checkDaily = () => {
      const now = Date.now();
      const lastClaim = user.lastDailyBonusClaim || 0;
      const oneDay = 24 * 60 * 60 * 1000;
      
      if (now - lastClaim >= oneDay) {
        setClaimableDaily(true);
        setTimeLeft('');
      } else {
        setClaimableDaily(false);
        const diff = oneDay - (now - lastClaim);
        const h = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, '0');
        const m = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
        const s = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');
        setTimeLeft(`${h}:${m}:${s}`);
      }
    };
    
    checkDaily();
    const interval = setInterval(checkDaily, 1000);
    return () => clearInterval(interval);
  }, [user.lastDailyBonusClaim]);
  
  const handleDailyClaimClick = () => {
    if (!claimableDaily || network.rewardPool < dailyBonusAmount) return;
    navigator.vibrate?.(30);
    onClaimDaily();
  };

  const handleTaskClick = (task: Task) => {
    if (user.completedTasks.includes(task.id)) return;
    navigator.vibrate?.(20);
    onCompleteTask(task.id);
  };

  const copyRefLink = () => {
    const link = `https://t.me/neurocoin_bot?start=${user.id}`;
    navigator.clipboard.writeText(link);
    navigator.vibrate?.(20);
    alert('Referral link copied!');
  };

  const poolHasFunds = network.rewardPool >= dailyBonusAmount;
  const isDailyDisabled = !claimableDaily || !poolHasFunds;
  
  const getDailyButtonContent = () => {
    if (claimableDaily) {
      if (poolHasFunds) {
        return t('earn_claim');
      } else {
        return 'POOL EMPTY';
      }
    }
    return <span className="font-mono">{timeLeft}</span>;
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto px-4 py-6 overflow-y-auto pb-32">
       <h2 className="text-2xl font-bold text-white mb-6 font-display uppercase tracking-wider">{t('earn_title')}</h2>
       <div className="flex gap-2 mb-6">
          <button onClick={() => setActiveTab('TASKS')} className={`flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all active:scale-95 ${activeTab === 'TASKS' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50' : 'bg-white/5 text-slate-500 border border-white/5'}`}>{t('earn_tab_tasks')}</button>
          <button onClick={() => setActiveTab('FRIENDS')} className={`flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all active:scale-95 ${activeTab === 'FRIENDS' ? 'bg-fuchsia-500/20 text-fuchsia-400 border border-fuchsia-500/50' : 'bg-white/5 text-slate-500 border border-white/5'}`}>{t('earn_tab_referrals')}</button>
       </div>

       {activeTab === 'TASKS' && (
         <div className="space-y-6">
            <div className="holo-card p-5 rounded-2xl relative group">
               <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-orange-500/5 opacity-50"></div>
               <div className="relative z-10 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                     <div className="text-3xl">🌞</div>
                     <div>
                        <div className="text-sm font-bold text-white uppercase">{t('earn_daily_title')}</div>
                        <div className="text-xs text-amber-400 font-mono">+{dailyBonusAmount} NRC</div>
                     </div>
                  </div>
                  <button onClick={handleDailyClaimClick} disabled={isDailyDisabled} className={`btn-glass w-28 h-12 text-center text-xs flex items-center justify-center ${!isDailyDisabled ? 'btn-glass-gold' : ''}`}>
                    {getDailyButtonContent()}
                  </button>
               </div>
            </div>

            <div className="space-y-3">
               <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest">{t('earn_tasks_list')}</h3>
               
               {allTasks.length > 0 ? (
                 allTasks.map(task => {
                   const isCompleted = user.completedTasks.includes(task.id);
                   return (
                     <div key={task.id} className={`holo-card p-4 rounded-xl flex justify-between items-center transition-all ${isCompleted ? 'opacity-40 grayscale' : ''}`}>
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center text-lg shrink-0 overflow-hidden">
                              {task.imageUrl ? <img src={task.imageUrl} alt="task" className="w-full h-full object-cover"/> : '📢'}
                            </div>
                            <div>
                               <div className="text-sm font-bold text-white">{task.title}</div>
                               <div className="text-xs text-cyan-400 font-mono">+{task.reward} NRC</div>
                            </div>
                         </div>
                         <button onClick={() => handleTaskClick(task)} disabled={isCompleted} className={`px-4 py-2 rounded-lg font-bold text-[10px] uppercase tracking-wider border transition-all active:scale-95 ${isCompleted ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-white/10 text-white border-white/20 hover:bg-white/20'}`}>
                           {isCompleted ? 'DONE' : 'CHECK'}
                         </button>
                      </div>
                   )
                 })
               ) : (
                 <div className="w-full text-center py-6 bg-white/5 border border-dashed border-white/10 rounded-xl">
                    <span className="text-2xl mb-2 block">📡</span>
                    <span className="font-bold text-white/80 text-sm">Нет доступных заданий</span>
                 </div>
               )}
            </div>
         </div>
       )}

       {activeTab === 'FRIENDS' && (
          <div className="space-y-6">
             <div className="holo-card p-6 rounded-2xl text-center border border-fuchsia-500/20">
                <div className="text-4xl mb-2">🤝</div>
                <h3 className="text-lg font-bold text-white mb-2">{t('earn_ref_title')}</h3>
                <p className="text-xs text-slate-400 mb-6 px-4">{t('earn_ref_desc')}</p>
                <div className="bg-black/40 p-3 rounded-xl flex items-center gap-2 mb-4">
                   <div className="flex-1 text-xs text-slate-300 font-mono truncate">https://t.me/neurocoin_bot?start={user.id}</div>
                   <button onClick={copyRefLink} className="p-2 bg-fuchsia-600 rounded-lg text-white hover:bg-fuchsia-500 active:scale-90 transition-transform">📋</button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-white/5 p-3 rounded-xl"><div className="text-xs text-slate-500 font-bold uppercase">{t('earn_ref_friends')}</div><div className="text-xl font-bold text-white">{user.referrals}</div></div>
                   <div className="bg-white/5 p-3 rounded-xl"><div className="text-xs text-slate-500 font-bold uppercase">{t('earn_ref_earned')}</div><div className="text-xl font-bold text-fuchsia-400">{user.referralEarnings} NRC</div></div>
                </div>
             </div>
             <div className="space-y-3">
               <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest">{t('earn_ref_list')}</h3>
               {user.referrals === 0 && (<div className="text-center text-sm text-slate-500 py-8 bg-black/20 rounded-xl border border-white/5">{t('earn_ref_no_partners')}</div>)}
             </div>
          </div>
       )}
    </div>
  );
};
