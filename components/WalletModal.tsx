
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { TonConnectButton, useTonWallet, useTonAddress } from '@tonconnect/ui-react';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const wallet = useTonWallet();
  const userFriendlyAddress = useTonAddress();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl animate-fade-in">
      <div className="w-full max-w-sm glass-premium rounded-3xl p-6 relative shadow-2xl animate-scale-in border border-white/10">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors z-10"
        >
          ✕
        </button>

        <div className="flex flex-col items-center mb-6 mt-2">
           <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(37,99,235,0.5)] mb-4">
             💎
           </div>
           <h2 className="text-xl font-display font-bold text-white tracking-widest">{t('wallet_title')}</h2>
           <p className="text-xs text-slate-400 mt-1">TON NETWORK</p>
        </div>

        {/* TON CONNECT BUTTON AREA */}
        <div className="flex justify-center mb-8">
            <TonConnectButton className="w-full" />
        </div>

        {!wallet ? (
            <div className="text-center p-4 bg-blue-500/10 rounded-xl border border-blue-500/30">
                <p className="text-blue-200 text-xs font-bold leading-relaxed">
                    Connect your wallet to purchase items directly with TON.
                </p>
            </div>
        ) : (
            <div className="space-y-4 animate-slide-up">
                <div className="bg-black/40 p-3 rounded-xl border border-white/5">
                    <label className="text-[9px] text-slate-500 font-bold uppercase mb-1 block">Your Connected Address</label>
                    <div className="text-[10px] font-mono text-cyan-400 break-all leading-tight">
                        {userFriendlyAddress}
                    </div>
                </div>
                 <div className="text-center py-4">
                    <h3 className="text-sm font-bold text-slate-300">Wallet Connected</h3>
                    <p className="text-[10px] text-slate-500 mt-2 px-4">
                        You can now make purchases in the Market tab. Withdrawals are disabled during the Genesis phase.
                    </p>
                </div>
            </div>
        )}

      </div>
      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scale-in { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
        .animate-scale-in { animation: scale-in 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>
    </div>
  );
};