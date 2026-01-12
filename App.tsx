
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { UserProfile, ShopItem, Tab, NetworkState, AppTheme, Task } from './types';
import { 
  INITIAL_USER_STATE, 
  SHOP_ITEMS, 
  INITIAL_NETWORK_STATE, 
  ADMIN_USER_IDS,
} from './constants';
import { MiningView } from './components/MiningView';
import { UpgradesView } from './components/UpgradesView';
import { NetworkView } from './components/NetworkView';
import { EarnView } from './components/EarnView';
import { CasinoView } from './components/CasinoView';
import { WalletModal } from './components/WalletModal';
import { SettingsModal } from './components/SettingsModal';
import { AdminPanel } from './components/AdminPanel';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { useTonConnectUI } from '@tonconnect/ui-react';
import io, { Socket } from 'socket.io-client';

// --- UI COMPONENTS ---
const IconMine = ({ active }: { active: boolean }) => ( <svg className={`h-6 w-6 transition-all duration-500 ${active ? "fill-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" : "fill-slate-500"}`} viewBox="0 0 24 24"><path d="M12.79 2.56l7.85 6.64a2 2 0 01.71 1.53v8.71a2 2 0 01-2 2H15a1 1 0 01-1-1v-5h-4v5a1 1 0 01-1 1H4.65a2 2 0 01-2-2V10.73a2 2 0 01.71-1.53l7.85-6.64a2 2 0 012.58 0z" /></svg> );
const IconShop = ({ active }: { active: boolean }) => ( <svg className={`h-6 w-6 transition-all duration-500 ${active ? "fill-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" : "fill-slate-500"}`} viewBox="0 0 24 24"><path d="M16 7h.99a2 2 0 012 2v9a2 2 0 01-2 2H7.01a2 2 0 01-2-2V9a2 2 0 012-2H8V5a4 4 0 018 0v2zM10 7h4V5a2 2 0 00-4 0v2z" /></svg> );
const IconGames = ({ active }: { active: boolean }) => ( <svg className={`h-6 w-6 transition-all duration-500 ${active ? "fill-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.5)]" : "fill-slate-500"}`} viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z"/><path d="M12 8l-2 4h4z" className="opacity-50"/></svg> );
const IconEarn = ({ active }: { active: boolean }) => ( <svg className={`h-6 w-6 transition-all duration-500 ${active ? "fill-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" : "fill-slate-500"}`} viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm1-5h-2v-2h2v2zm0-4h-2V7h2v4z"/><path d="M7 11h2v2H7zm0-4h2v2H7z" className="opacity-50" /></svg> );
const IconStats = ({ active }: { active: boolean }) => ( <svg className={`h-6 w-6 transition-all duration-500 ${active ? "fill-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" : "fill-slate-500"}`} viewBox="0 0 24 24"><path d="M3 3a1 1 0 000 2h.22l2.36 10.64A3 3 0 008.52 18h9.09a3 3 0 002.94-2.34L22.65 6.5A1 1 0 0021.67 5.3H6.1L5.64 3.22A1 1 0 004.66 2H3z" /><path d="M16 12.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" /></svg> );
const NewsTicker = ({ price, pool, mined }: { price: number, pool: number, mined: number }) => ( <div className="w-full h-8 bg-black/60 border-b border-white/5 backdrop-blur-md overflow-hidden flex items-center z-50 shrink-0 absolute top-0 left-0 pointer-events-none"><div className="whitespace-nowrap animate-[scroll_40s_linear_infinite] flex gap-12 items-center pl-[100%]">{[`NRC/TON: ${price.toFixed(6)}`,`LIQUIDITY: ${(pool).toLocaleString()} TON`,`SUPPLY: ${(mined).toLocaleString()} NRC`,"MARKET: ONLINE","NEUROCOIN v2.3"].map((text, i) => (<div key={i} className="flex items-center gap-3 opacity-60"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_#10b981]"></span><span className="text-[10px] font-sans font-bold text-slate-300 tracking-widest uppercase">{text}</span></div>))}</div><style>{`@keyframes scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-100%); } }`}</style></div> );
const BlockMinedEffect = ({ onEnd }: { onEnd: () => void }) => { useEffect(() => { const timer = setTimeout(onEnd, 2000); return () => clearTimeout(timer); }, [onEnd]); return ( <div className="fixed inset-0 z-[999] pointer-events-none flex items-center justify-center bg-black/50 animate-fade-in-out"><div className="w-48 h-48 rounded-full bg-cyan-500/50 blur-3xl animate-ping-slow"></div><div className="absolute font-display text-4xl font-black text-white drop-shadow-lg tracking-widest animate-zoom-in-out">BLOCK MINED</div></div> ); };
const LoadingScreen = ({ text }: { text: string }) => (<div className="fixed inset-0 bg-black z-[999] flex flex-col items-center justify-center"><div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-cyan-500 animate-spin"></div><p className="text-cyan-400 mt-4 font-mono tracking-widest animate-pulse">{text}</p></div>);

declare global { interface Window { Telegram: any; } }

const AppContent: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [user, setUser] = useState<UserProfile>({...INITIAL_USER_STATE});
  const [network, setNetwork] = useState<NetworkState>(INITIAL_NETWORK_STATE);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.MINING);
  const [notification, setNotification] = useState<string | null>(null);
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<AppTheme>('NEON');
  const [auroraEnabled, setAuroraEnabled] = useState(true);
  const [showBlockMined, setShowBlockMined] = useState(false);
  const [bgFlash, setBgFlash] = useState(false);
  const { t } = useLanguage();
  const socketRef = useRef<Socket | null>(null);
  
  useEffect(() => { document.body.className = ''; document.body.classList.add(`theme-${currentTheme.toLowerCase()}`); }, [currentTheme]);

  useEffect(() => {
    window.Telegram?.WebApp?.ready();
    window.Telegram?.WebApp?.expand();

    const socket = io(); // Connect to the server
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('[Socket] Connected to server!');
      setIsConnected(true);
      const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
      socket.emit('user_connect', tgUser || { id: `mock_${Date.now()}`, username: 'MockUser' });
    });

    socket.on('disconnect', () => {
      console.log('[Socket] Disconnected from server.');
      setIsConnected(false);
      setIsLoading(true); // Show loading screen on disconnect
    });

    socket.on('init_state', (data: { userProfile: UserProfile, networkState: NetworkState, allTasks: Task[] }) => {
      setUser(data.userProfile);
      setNetwork(data.networkState);
      setAllTasks(data.allTasks);
      setIsLoading(false);
      console.log('[Socket] Initial state received.');
    });

    socket.on('update_user_profile', (updatedUser: Partial<UserProfile>) => {
        setUser(prev => ({ ...prev, ...updatedUser }));
    });
    
    socket.on('network_tick', (updatedNetwork: NetworkState) => {
        setNetwork(updatedNetwork);
    });

    socket.on('notification', (message: string) => {
        setNotification(message);
    });

    socket.on('block_mined_by_you', () => {
        setShowBlockMined(true);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleTap = useCallback(() => { 
    if (user.energy >= 1) {
      socketRef.current?.emit('user_action', { type: 'TAP' });
      setBgFlash(true); 
      setTimeout(() => setBgFlash(false), 500); 
    } 
  }, [user.energy]);
  
  const handleBuy = async (itemId: string, currency: 'TON' | 'NRC'): Promise<boolean> => {
    socketRef.current?.emit('user_action', { type: 'BUY_ITEM', payload: { itemId, currency } });
    return true; // Assume success, server will update state
  };

  const handleBuyTheme = (theme: AppTheme, price: number) => {
    setNotification(`Theme purchase coming soon.`);
  };

  const handleClaimDaily = () => socketRef.current?.emit('user_action', { type: 'CLAIM_DAILY' });
  const handleCompleteTask = (taskId: string) => socketRef.current?.emit('user_action', { type: 'COMPLETE_TASK', payload: { taskId } });
  const handleCasinoAction = (action: any) => socketRef.current?.emit('casino_action', action);
  const handleCreditUser = (userId: string, amount: number, currency: 'TON' | 'NRC') => socketRef.current?.emit('admin_action', { type: 'CREDIT_USER', payload: { userId, amount, currency } });
  const handleDeleteTask = (taskId: string) => socketRef.current?.emit('admin_action', { type: 'DELETE_TASK', payload: { taskId } });

  const currentPrice = network.totalMined > 0 ? (network.liquidityPoolTON / network.totalMined) : 0;

  if (isLoading) {
      return <LoadingScreen text={t('loading')} />;
  }

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-transparent text-white overflow-hidden relative font-sans">
      {auroraEnabled && <div className={`aurora-bg ${bgFlash ? 'flash' : ''}`}></div>}
      {ADMIN_USER_IDS.includes(user.id) && <AdminPanel isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} network={network} onUpdateNetwork={(updates) => {}} onAddTask={()=>{}} onCreditUser={handleCreditUser} allTasks={allTasks} onDeleteTask={handleDeleteTask} />}
      {showBlockMined && <BlockMinedEffect onEnd={() => setShowBlockMined(false)} />}
      <div className={`fixed top-3 right-3 w-2.5 h-2.5 rounded-full z-[101] transition-all ${isConnected ? 'bg-green-500 shadow-[0_0_5px_#22c55e]' : 'bg-red-500 shadow-[0_0_5px_#ef4444] animate-pulse'}`} title={isConnected ? 'Connected' : 'Disconnected'}></div>
      <div className="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none z-0 mix-blend-overlay"></div>
      
      {notification && (<div className="absolute top-16 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm"><div className={`glass-premium px-4 py-3 rounded-xl flex items-center justify-between gap-3 animate-slide-up shadow-2xl border bg-gradient-to-r from-emerald-900/80 to-black/80 border-emerald-500/30`}><div className="flex items-center gap-3"><div className={`w-2 h-2 rounded-full animate-pulse bg-emerald-400`}></div><span className="text-xs font-bold tracking-wide text-white font-mono uppercase flex-1">{notification}</span></div><button onClick={() => setNotification(null)} className="p-1 rounded-full hover:bg-white/10 active:scale-90 transition-all text-white/50 hover:text-white" aria-label="Close notification"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg></button></div></div>)}

      <WalletModal isOpen={isWalletOpen} onClose={() => setIsWalletOpen(false)}/>
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} user={user} currentTheme={currentTheme} setTheme={setCurrentTheme} auroraEnabled={auroraEnabled} setAuroraEnabled={setAuroraEnabled} onBuyEffect={()=>{}} onBuyTheme={handleBuyTheme} onOpenAdmin={() => setIsAdminOpen(true)}/>
      <NewsTicker price={currentPrice} pool={network.liquidityPoolTON} mined={network.totalMined} />
      <main className="flex-1 relative z-10 flex flex-col pt-8 overflow-hidden">
        {activeTab === Tab.MINING && (<MiningView user={user} network={network} onTap={handleTap} onOpenWallet={() => setIsWalletOpen(true)} onOpenSettings={() => setIsSettingsOpen(true)}/>)}
        {activeTab === Tab.SHOP && (<UpgradesView user={user} items={SHOP_ITEMS} onBuy={handleBuy} onBuyPremium={()=>{}} />)}
        {activeTab === Tab.GAMES && (<CasinoView user={user} network={network} onAction={handleCasinoAction} />)}
        {activeTab === Tab.EARN && (<EarnView user={user} allTasks={allTasks} dailyBonusAmount={network.dailyBonusAmount} onClaimDaily={handleClaimDaily} onCompleteTask={handleCompleteTask} network={network} onGetTask={() => {}} currentTask={null} />)}
        {activeTab === Tab.NETWORK && (<NetworkView network={network} user={user} />)}
      </main>
      <div className="absolute bottom-6 left-0 w-full z-50 flex justify-center px-4 pointer-events-none"><nav className="glass-premium px-2 py-2 rounded-3xl flex items-center gap-2 shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative max-w-[340px] w-full justify-between pointer-events-auto">
        {[{ id: Tab.MINING, icon: IconMine },{ id: Tab.SHOP, icon: IconShop },{ id: Tab.GAMES, icon: IconGames },{ id: Tab.EARN, icon: IconEarn },{ id: Tab.NETWORK, icon: IconStats }].map((tab) => (<button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`relative w-12 h-12 rounded-2xl flex flex-col items-center justify-center transition-all duration-300 active:scale-95 active:brightness-90 ${activeTab === tab.id ? 'bg-white/10 scale-105 border border-white/5' : 'hover:bg-white/5 opacity-70'}`}><tab.icon active={activeTab === tab.id} /><div className={`absolute -bottom-1 w-1.5 h-1.5 rounded-full transition-all duration-300 ${activeTab === tab.id ? 'bg-cyan-400 shadow-[0_0_5px_#22d3ee]' : 'bg-transparent'}`}></div></button>))}
      </nav></div>
      <style>{`
        .animate-fade-in-out { animation: fade-in-out 2s ease-in-out forwards; } @keyframes fade-in-out { 0%, 100% { opacity: 0; } 20%, 80% { opacity: 1; } }
        .animate-zoom-in-out { animation: zoom-in-out 2s ease-in-out forwards; } @keyframes zoom-in-out { 0% { transform: scale(0.5); opacity: 0; } 20% { transform: scale(1); opacity: 1; } 80% { transform: scale(1); opacity: 1; } 100% { transform: scale(1.2); opacity: 0; } }
      `}</style>
    </div>
  );
};

const App: React.FC = () => { return (<LanguageProvider><AppContent /></LanguageProvider>); };
export default App;