
import React, { useState, useMemo, useEffect } from 'react';
import { ShopItem, UserProfile, ShopCategory } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { calculatePrice } from '../constants';

interface PremiumCardProps {
  user: UserProfile;
  onBuyPremium: (duration: number, price: number) => void;
}

const PremiumCard: React.FC<PremiumCardProps> = ({ user, onBuyPremium }) => {
  const { t } = useLanguage();
  const now = Date.now();
  const timeLeftMs = (user.premiumExpiry || 0) - now;
  const daysLeft = Math.ceil(timeLeftMs / (1000 * 60 * 60 * 24));

  const handleBuyClick = (duration: number, price: number) => {
    navigator.vibrate?.(50);
    onBuyPremium(duration, price);
  };

  const premiumOptions = [
    { duration: 7, price: 5, label: '7 ДНЕЙ' },
    { duration: 30, price: 15, label: '30 ДНЕЙ' },
    { duration: 180, price: 80, label: '180 ДНЕЙ' }
  ];

  return (
    <div className="holo-card rounded-2xl p-0 flex flex-col transition-all duration-300 border-2 border-amber-500/50 bg-gradient-to-br from-amber-900/20 via-black to-black shadow-[0_0_30px_rgba(251,191,36,0.2)] mb-5">
      <div className="p-4 flex items-center gap-4 relative z-10">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-700 border border-amber-300/50 flex items-center justify-center text-4xl shadow-[0_5px_15px_rgba(0,0,0,0.5)] shrink-0">
          👑
        </div>
        <div className="flex-1 min-w-0 pt-1">
          <h3 className="font-bold font-display text-lg text-amber-300 truncate tracking-tight">ПРЕМИУМ ДОСТУП</h3>
          <p className="text-[11px] text-slate-400 font-medium leading-relaxed">Золотой никнейм, отсутствие комиссий и эксклюзивные бонусы.</p>
        </div>
      </div>
      
      {user.isPremium && timeLeftMs > 0 && (
        <div className="mx-4 mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-center">
          <p className="text-sm font-bold text-green-300">СТАТУС АКТИВЕН</p>
          <p className="text-xs text-slate-300">Осталось: {daysLeft} дней</p>
        </div>
      )}
      
      <div className="p-4 pt-0 flex flex-col sm:flex-row gap-3">
        {premiumOptions.map(opt => (
          <button
            key={opt.duration}
            onClick={() => handleBuyClick(opt.duration, opt.price)}
            className="btn-glass btn-glass-gold flex-1 py-3 text-xs"
          >
            <div className="flex flex-col items-center leading-none gap-0.5">
              <span>{opt.label}</span>
              <span className="text-[10px] opacity-80">{opt.price} TON</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

interface UpgradesViewProps {
  user: UserProfile;
  items: ShopItem[];
  onBuy: (itemId: string, currency: 'TON' | 'NRC') => Promise<boolean>;
  onBuyPremium: (duration: number, price: number) => void;
}

export const UpgradesView: React.FC<UpgradesViewProps> = ({ user, items, onBuy, onBuyPremium }) => {
  const { t, language } = useLanguage();
  const [activeCat, setActiveCat] = useState<ShopCategory>('UPGRADES');
  const [buyingItemId, setBuyingItemId] = useState<string | null>(null);

  useEffect(() => {
    setBuyingItemId(null);
  }, [user]);

  const filteredItems = useMemo(() => items.filter(i => i.category === activeCat), [items, activeCat]);

  const categories: { id: ShopCategory; label: string }[] = [
    { id: 'UPGRADES', label: t('shop_cat_upgrades') },
    { id: 'MINERS', label: t('shop_cat_miners') },
    { id: 'FARMS', label: t('shop_cat_farms') },
    { id: 'STORE', label: t('shop_cat_store') },
  ];

  const handleBuyClick = async (itemId: string, currency: 'TON' | 'NRC') => {
    if (buyingItemId) return;
    navigator.vibrate?.(30);
    setBuyingItemId(itemId);
    const success = await onBuy(itemId, currency);
    // On a real server, we wait for the user state to update via socket.
    // The buyingItemId will be reset by the useEffect hook watching the user object.
    // If the purchase fails, we can reset it here after a timeout or server message.
    if (!success) {
      setTimeout(() => setBuyingItemId(null), 500);
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
      <div className="shrink-0 px-4 pt-4 bg-black/80 backdrop-blur-xl border-b border-white/5 z-20 pb-4">
         <div className="flex items-center justify-between mb-4 max-w-lg mx-auto w-full">
            <div>
               <h2 className="text-2xl font-display font-black text-gradient-cyan tracking-tighter drop-shadow-lg">{t('shop_title')}</h2>
               <p className="text-[10px] text-cyan-500 font-bold uppercase tracking-widest">{t('shop_subtitle')}</p>
            </div>
            <div className="glass-premium px-4 py-2 rounded-xl flex items-center gap-2 border border-white/10">
               <span className="text-xs font-bold text-cyan-300 font-mono">{Math.floor(user.balanceNRC).toLocaleString()} NRC</span>
            </div>
         </div>
         <div className="flex p-1.5 bg-slate-900 rounded-xl border border-white/10 overflow-x-auto no-scrollbar shadow-inner max-w-lg mx-auto w-full gap-1">
           {categories.map(cat => ( <button key={cat.id} onClick={() => setActiveCat(cat.id)} className={`flex-1 py-2 px-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all whitespace-nowrap min-w-[70px] active:scale-95 active:brightness-90 ${activeCat === cat.id ? 'bg-gradient-to-b from-slate-700 to-slate-800 text-white shadow-[0_2px_5px_rgba(0,0,0,0.5)] border border-white/10' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}>{cat.label}</button>))}
         </div>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-32">
        <div className="grid grid-cols-1 gap-5 max-w-lg mx-auto">
          {activeCat === 'STORE' && <PremiumCard user={user} onBuyPremium={onBuyPremium} />}
          {filteredItems.map((item) => {
            const currentLevel = user.inventory[item.id] || 0;
            const isMaxed = currentLevel >= item.maxLevel;
            const isSoldOut = item.globalLimit && (item.globalSold || 0) >= item.globalLimit;
            const isBuying = buyingItemId === item.id;
            
            const priceTON = calculatePrice(item.baseCostTON, item.growthFactorTON, currentLevel);
            const priceNRC = calculatePrice(item.baseCostNRC, item.growthFactorNRC, currentLevel);
            const canAffordNRC = user.balanceNRC >= priceNRC;

            const hasTonPrice = item.baseCostTON > 0;
            const hasNrcPrice = item.baseCostNRC > 0;

            return (
              <div key={item.id} className={`holo-card rounded-2xl p-0 flex flex-col transition-all duration-300 ${(isMaxed || isSoldOut) ? 'opacity-60 grayscale' : 'hover:scale-[1.01]'}`}>
                 <div className="p-4 flex items-start gap-4 relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-800 to-black border border-white/10 flex items-center justify-center text-3xl shadow-[0_5px_15px_rgba(0,0,0,0.5)] relative shrink-0"><div className="absolute -inset-1 bg-cyan-500/10 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div><span className="relative z-10 drop-shadow-md">{item.icon}</span></div>
                    <div className="flex-1 min-w-0 pt-1">
                       <div className="flex justify-between items-start mb-1"><h3 className="font-bold font-display text-lg text-white truncate pr-2 tracking-tight">{item.name[language]}</h3><span className="text-[10px] font-mono font-bold bg-white/10 px-2 py-0.5 rounded text-cyan-400 border border-white/5 shrink-0">LVL {currentLevel}</span></div>
                       <p className="text-[11px] text-slate-400 font-medium leading-relaxed mb-3 line-clamp-2">{item.description[language]}</p>
                       {!isMaxed && !isSoldOut && (
                         <div className="flex gap-2 flex-wrap">
                            {item.effectType === 'CLICK' && ( <span className="text-[9px] bg-amber-500/10 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/20 font-bold uppercase">+CLICK</span> )}
                            {(item.effectType === 'PASSIVE' || item.effectType === 'GLOBAL_MINER') && ( <span className="text-[9px] bg-blue-500/10 text-blue-300 px-1.5 py-0.5 rounded border border-blue-500/20 font-bold uppercase">+AUTO</span> )}
                         </div>
                       )}
                    </div>
                 </div>
                 <div className="p-4 pt-0 flex gap-3">
                   {!isMaxed && !isSoldOut ? (
                     <>
                      {hasTonPrice && ( <button onClick={() => handleBuyClick(item.id, 'TON')} disabled={isBuying} className={`btn-glass flex-1 py-3 text-xs relative overflow-hidden group btn-glass-cyan`}><div className="flex flex-col items-center leading-none gap-0.5"><span>{isBuying ? '...' : 'BUY'}</span><span className="text-[10px] opacity-80">{priceTON.toFixed(2)} TON</span></div></button> )}
                      {hasNrcPrice && ( <button onClick={() => handleBuyClick(item.id, 'NRC')} disabled={!canAffordNRC || isBuying} className={`btn-glass flex-1 py-3 text-xs relative overflow-hidden ${canAffordNRC ? 'btn-glass-pink' : ''}`}><div className="flex flex-col items-center leading-none gap-0.5"><span>{isBuying ? '...' : 'BUY'}</span><span className="text-[10px] opacity-80">{priceNRC.toLocaleString('en-US', { maximumFractionDigits: 0 })} NRC</span></div></button> )}
                     </>
                   ) : ( <div className="w-full py-3 bg-white/5 rounded-xl text-center text-[10px] font-bold text-slate-400 border border-white/5 uppercase tracking-[0.2em]">{isSoldOut ? t('shop_sold_out') : t('shop_max_level')}</div> )}
                 </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};