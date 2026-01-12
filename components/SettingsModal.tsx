
import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { AppTheme, UserProfile } from '../types';
import { ADMIN_USER_IDS } from '../constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  currentTheme: AppTheme;
  setTheme: (t: AppTheme) => void;
  auroraEnabled: boolean;
  setAuroraEnabled: (enabled: boolean) => void;
  onBuyEffect: (type: 'AVATAR' | 'NAME') => void;
  onBuyTheme: (theme: AppTheme, price: number) => void;
  onOpenAdmin: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen, onClose, user, currentTheme, setTheme, auroraEnabled, setAuroraEnabled, onBuyEffect, onBuyTheme, onOpenAdmin
}) => {
  const { t, language, setLanguage } = useLanguage();
  const [adminTapCount, setAdminTapCount] = useState(0);

  if (!isOpen) return null;

  const handleIdClick = () => {
    if (!ADMIN_USER_IDS.includes(user.id)) return;
    const newCount = adminTapCount + 1;
    setAdminTapCount(newCount);
    if (newCount >= 5) {
      onOpenAdmin();
      setAdminTapCount(0);
      onClose();
    }
  };

  const hasTheme = (theme: AppTheme) => (user.purchasedThemes || []).includes(theme);

  const premiumThemes: { id: AppTheme; name: string; price: number; style: string }[] = [
    { id: 'VIOLET', name: 'NEON-VIOLET', price: 5, style: 'border-purple-500 bg-purple-500/10 text-purple-400' },
    { id: 'LIGHT', name: 'LIGHT', price: 5, style: 'border-sky-500 bg-sky-500/10 text-sky-400' },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-[#0a0a0a] border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 relative shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto">
        
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">{t('settings_title')}</h2>
          <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 active:scale-95">✕</button>
        </div>

        <div className="mb-6">
           <label className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3 block">{t('settings_lang')}</label>
           <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
              <button onClick={() => setLanguage('ru')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all active:scale-95 ${language === 'ru' ? 'bg-cyan-500/20 text-cyan-400 shadow-md border border-cyan-500/30' : 'text-slate-400 hover:bg-white/10'}`}>Русский</button>
              <button onClick={() => setLanguage('en')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all active:scale-95 ${language === 'en' ? 'bg-cyan-500/20 text-cyan-400 shadow-md border border-cyan-500/30' : 'text-slate-400 hover:bg-white/10'}`}>English</button>
           </div>
        </div>

        <div className="mb-6">
           <label className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3 block">{t('settings_theme')}</label>
           <div className="grid grid-cols-3 gap-2">
              <button onClick={() => setTheme('NEON')} className={`py-3 rounded-xl border transition-transform active:scale-95 ${currentTheme === 'NEON' ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400' : 'border-white/10 bg-black text-slate-500'} font-bold text-xs`}>NEON</button>
              <button onClick={() => setTheme('GOLD')} className={`py-3 rounded-xl border transition-transform active:scale-95 ${currentTheme === 'GOLD' ? 'border-amber-500 bg-amber-500/10 text-amber-400' : 'border-white/10 bg-black text-slate-500'} font-bold text-xs`}>GOLD</button>
              <button onClick={() => setTheme('MATRIX')} className={`py-3 rounded-xl border transition-transform active:scale-95 ${currentTheme === 'MATRIX' ? 'border-green-500 bg-green-500/10 text-green-400' : 'border-white/10 bg-black text-slate-500'} font-bold text-xs`}>MATRIX</button>
           </div>
           <div className="grid grid-cols-2 gap-2 mt-2">
              {premiumThemes.map(theme => (
                 hasTheme(theme.id) ? (
                   <button key={theme.id} onClick={() => setTheme(theme.id)} className={`py-3 rounded-xl border transition-transform active:scale-95 ${currentTheme === theme.id ? theme.style : 'border-white/10 bg-black text-slate-500'} font-bold text-xs`}>{theme.name}</button>
                 ) : (
                   <button key={theme.id} onClick={() => onBuyTheme(theme.id, theme.price)} className="py-3 rounded-xl border border-dashed border-white/20 bg-black text-white font-bold text-xs flex flex-col items-center gap-1 active:scale-95"><span>{theme.name}</span><span className="text-[10px] text-cyan-400">{theme.price} TON</span></button>
                 )
              ))}
           </div>
        </div>
        
        <div className="mb-6">
           <label className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3 block">{t('settings_effects')}</label>
           <div className="bg-white/5 rounded-xl p-3 flex justify-between items-center">
              <span className="font-bold text-sm text-slate-300">{t('settings_aurora')}</span>
              <button onClick={() => setAuroraEnabled(!auroraEnabled)} className={`w-12 h-6 rounded-full flex items-center p-1 transition-colors ${auroraEnabled ? 'bg-cyan-500' : 'bg-slate-700'}`}>
                 <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${auroraEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </button>
           </div>
        </div>

        <div className={`text-center pt-6 border-t border-white/5 ${ADMIN_USER_IDS.includes(user.id) ? 'cursor-pointer' : 'cursor-default'}`} onClick={handleIdClick}>
           <div className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mb-1">{t('settings_userid')}</div>
           <div className="text-2xl font-mono font-black text-white/20 select-none">#{user.id.replace('user_', '').padStart(4, '0')}</div>
           {adminTapCount > 0 && ADMIN_USER_IDS.includes(user.id) && (<div className="text-[9px] text-red-900 mt-1">Dev: {5 - adminTapCount}</div>)}
        </div>

      </div>
    </div>
  );
};