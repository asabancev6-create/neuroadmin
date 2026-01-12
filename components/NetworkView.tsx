
import React, { useMemo, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { formatHashrate, formatDifficulty } from '../utils/blockchain';
import { NetworkState, LeaderboardEntry, UserProfile, HistoryData } from '../types';
import { MAX_SUPPLY } from '../constants';

interface NetworkViewProps {
  network: NetworkState;
  user: UserProfile;
}

type GraphType = 'MINING' | 'PRICE';
type TimeFrame = '1H' | '24H' | '7D';

export const NetworkView: React.FC<NetworkViewProps> = ({ network, user }) => {
  const { t } = useLanguage();
  const [graphType, setGraphType] = useState<GraphType>('MINING');
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('24H');
  
  const leaderboard = network.leaderboard || [];
  const remainingSupply = Math.max(0, MAX_SUPPLY - network.totalMined);
  const percentMined = (network.totalMined / MAX_SUPPLY) * 100;
  
  const getGraphData = (): number[] => {
      const historyKey = graphType === 'MINING' ? network.miningHistory : network.priceHistory;
      switch(timeFrame) {
          case '1H': return historyKey.hour;
          case '24H': return historyKey.day;
          case '7D': return historyKey.week;
          default: return historyKey.day;
      }
  };

  const renderModernGraph = () => {
    const data = getGraphData();
    if (!data || data.length < 2) return (
        <div className="h-full w-full flex items-center justify-center text-[10px] text-slate-500 font-mono animate-pulse">
            GATHERING DATA...
        </div>
    );

    const height = 120;
    const width = 300;
    const padTop = 10;
    const padBottom = 10;
    const drawHeight = height - (padTop + padBottom);

    const maxVal = Math.max(...data, 0);
    const minVal = Math.min(...data, 0);
    const range = maxVal - minVal;

    const getY = (val: number) => {
        if (range === 0) return height / 2;
        const normalized = (val - minVal) / range;
        return (height - padBottom) - (normalized * drawHeight);
    };

    let pathD = `M 0 ${getY(data[0])}`;
    
    for (let i = 0; i < data.length - 1; i++) {
        const x0 = (i / (data.length - 1)) * width;
        const y0 = getY(data[i]);
        const x1 = ((i + 1) / (data.length - 1)) * width;
        const y1 = getY(data[i + 1]);
        const cp1x = x0 + (x1 - x0) / 2;
        const cp1y = y0;
        const cp2x = x0 + (x1 - x0) / 2;
        const cp2y = y1;
        pathD += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x1} ${y1}`;
    }

    const fillD = `${pathD} L ${width} ${height} L 0 ${height} Z`;
    const color = graphType === 'MINING' ? '#00F2FF' : '#F59E0B'; 

    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="overflow-visible">
         <defs>
            <linearGradient id={`grad-${graphType}`} x1="0" y1="0" x2="0" y2="1">
               <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
               <stop offset="100%" stopColor={color} stopOpacity="0"/>
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>
         </defs>
         <path d={fillD} fill={`url(#grad-${graphType})`} />
         <path d={pathD} fill="none" stroke={color} strokeWidth="3" filter="url(#glow)" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
         <circle cx={width} cy={getY(data[data.length - 1])} r="4" fill="white" stroke={color} strokeWidth="2" className="animate-pulse" />
      </svg>
    );
  };

  return (
    <div className="flex flex-col h-full w-full px-4 pt-6 pb-32 overflow-y-auto relative">
      
      <div className="flex justify-between items-center mb-6 z-30 relative">
          <h2 className="text-2xl font-display font-black text-white drop-shadow-md">{t('stats_title')}</h2>
      </div>

      <div className="z-20 relative transform transition-transform hover:scale-[1.01] duration-300">
          <div className="bg-black/80 backdrop-blur-xl rounded-xl p-4 mb-8 border border-cyan-500/30 shadow-[0_10px_30px_-5px_rgba(0,0,0,0.8)] relative overflow-hidden flex flex-col gap-3 ring-1 ring-white/10">
             <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
             <div className="flex justify-between items-end relative z-10">
                <div className="flex flex-col">
                   <span className="text-[9px] text-cyan-400 font-bold uppercase tracking-[0.2em] mb-1 opacity-90 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full shadow-[0_0_5px_#22d3ee]"></div>
                      {t('stats_supply')}
                   </span>
                   <span className="text-2xl font-mono font-black text-white tracking-tight drop-shadow-[0_0_15px_rgba(34,211,238,0.3)] leading-none mt-1">
                      {Math.floor(network.totalMined).toLocaleString()}
                   </span>
                </div>
                <div className="flex flex-col items-end">
                   <span className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] mb-1">REMAINING</span>
                   <span className="text-sm font-mono font-bold text-slate-200 tracking-tight">
                      {Math.floor(remainingSupply).toLocaleString()}
                   </span>
                   <span className="text-[9px] text-cyan-500 font-mono mt-0.5">{percentMined.toFixed(2)}% MINED</span>
                </div>
             </div>
             <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-white/5 relative mt-1 shadow-inner">
                 <div 
                   className="h-full bg-gradient-to-r from-cyan-600 via-cyan-400 to-white shadow-[0_0_10px_#22d3ee]"
                   style={{ width: `${percentMined}%` }}
                 ></div>
             </div>
          </div>
      </div>

      <div className="z-10 relative">
          <div className="glass-premium rounded-2xl p-1 mb-6 border border-white/10 shadow-2xl relative">
             <div className="p-3 flex justify-between items-center bg-black/40 rounded-t-xl">
                 <div className="flex gap-1 bg-black/50 p-1 rounded-lg">
                    <button onClick={() => setGraphType('MINING')} className={`px-3 py-1 text-[9px] font-bold rounded transition-all uppercase ${graphType === 'MINING' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.2)]' : 'text-slate-500 hover:text-slate-300'}`}>MINING</button>
                    <button onClick={() => setGraphType('PRICE')} className={`px-3 py-1 text-[9px] font-bold rounded transition-all uppercase ${graphType === 'PRICE' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50 shadow-[0_0_10px_rgba(245,158,11,0.2)]' : 'text-slate-500 hover:text-slate-300'}`}>PRICE</button>
                 </div>
                 <div className="flex gap-2">{(['1H', '24H', '7D'] as TimeFrame[]).map(tf => (<button key={tf} onClick={() => setTimeFrame(tf)} className={`text-[9px] font-bold transition-colors ${timeFrame === tf ? 'text-white underline decoration-2 underline-offset-4' : 'text-slate-600 hover:text-slate-400'}`}>{tf}</button>))}</div>
             </div>
             <div className="h-40 w-full bg-gradient-to-b from-slate-900/50 to-black/50 rounded-b-xl relative overflow-hidden">
                <div className="absolute inset-0 border-t border-white/5 top-1/4"></div>
                <div className="absolute inset-0 border-t border-white/5 top-2/4"></div>
                <div className="absolute inset-0 border-t border-white/5 top-3/4"></div>
                <div className="absolute inset-0 p-0">{renderModernGraph()}</div>
             </div>
          </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8 z-10 relative">
          <div className="glass-panel p-4 rounded-xl border-l-2 border-emerald-500">
             <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">{t('stats_hashrate')} (GLOBAL)</div>
             <div className="text-sm md:text-lg font-mono font-bold text-emerald-400 truncate" title={formatHashrate(network.networkHashRate)}>{formatHashrate(network.networkHashRate)}</div>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-2 border-amber-500">
             <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">{t('mining_difficulty')}</div>
             <div className="text-sm md:text-lg font-mono font-bold text-amber-400 truncate">{formatDifficulty(network.difficulty)}</div>
          </div>
      </div>

      <div className="z-10 relative">
         <h3 className="text-sm font-bold text-slate-300 mb-4 uppercase tracking-wider flex items-center gap-2"><span>🏆</span> {t('stats_leaderboard')}</h3>
         <div className="flex justify-between px-3 mb-2 text-[9px] text-slate-500 uppercase font-bold">
            <span>Rank / User</span>
            <span>NRC</span>
         </div>
         <div className="flex flex-col gap-2">
            {leaderboard.length === 0 ? (
                <div className="text-center text-xs text-slate-500 py-4">Scanning network nodes...</div>
            ) : leaderboard.map((entry) => {
               const isMe = entry.id === user.id;
               return (
                 <div key={entry.id} className={`flex justify-between items-center p-3 rounded-xl border transition-all relative overflow-hidden ${entry.isWhale ? 'bg-gradient-to-r from-amber-500/20 to-transparent border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.1)]' : isMe ? 'bg-cyan-900/20 border-cyan-500/50' : 'bg-white/5 border-white/5'}`}>
                    {entry.isWhale && <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-amber-400 to-transparent opacity-20"></div>}
                    <div className="flex items-center gap-4 relative z-10">
                       <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shadow-lg ${entry.rank === 1 ? 'bg-yellow-400 text-black' : 'bg-slate-800 text-slate-400'}`}>{entry.rank === 1 ? '👑' : entry.rank}</div>
                       <div>
                          <div className={`flex items-center gap-1 font-bold text-sm ${isMe ? 'text-cyan-400' : 'text-white'}`}>
                             <span className="max-w-[120px] truncate">{entry.username}</span>
                             {entry.isPremium && <span className="text-[10px]">💠</span>}
                             {isMe && <span className="text-[8px] bg-cyan-900 px-1 rounded ml-1 border border-cyan-500/30">YOU</span>}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono">{formatHashrate(entry.hashrate)}/s</div>
                       </div>
                    </div>
                    <div className="text-xs font-mono font-medium text-slate-300 relative z-10">{Math.floor(entry.balanceNRC).toLocaleString()}</div>
                 </div>
               );
            })}
         </div>
      </div>
    </div>
  );
};