
import { ShopItem, UserProfile, NetworkState, Task, AppTheme } from './types';

// GLOBAL SETTINGS
export const MAX_SUPPLY = 13000000;
export const POOL_WALLET_ADDRESS = "UQAx408EfLCH0JZWxffL1c5aMSSFpNcgXLW_ezucTOqOE0_V";
export const TARGET_BLOCK_TIME = 6 * 60 * 1000; // 6 minutes in milliseconds
export const INITIAL_BLOCK_REWARD = 50;
export const HALVING_INTERVAL = 130000;
export const DIFFICULTY_ADJUSTMENT_INTERVAL = 1300; 
export const ENERGY_REGEN_RATE = 2; 

// --- ADMIN ---
// This is the unique identifier for the user who can access the admin panel.
// To add a new admin, add their Telegram User ID to this array.
export const ADMIN_USER_IDS = ['7010848744', 'YOUR_TELEGRAM_ID_HERE', '123456789'];

// Start with 0 mining history (Genesis)
const INITIAL_MINING_HISTORY = {
  hour: Array(60).fill(0),
  day: Array(24).fill(0),
  week: Array(7).fill(0)
};

// Start with 0 price history for a fresh launch
const INITIAL_PRICE_HISTORY = {
  hour: Array(60).fill(0),
  day: Array(24).fill(0),
  week: Array(7).fill(0)
};

export const INITIAL_TASKS: Task[] = [];

export const INITIAL_USER_STATE: UserProfile = {
  id: 'default_user_12345', // Changed from 'user_001'
  username: 'Genesis_Miner',
  balanceNRC: 0,
  balanceTON: 0, 
  energy: 2000,
  maxEnergy: 2000,
  hashRateClick: 1, 
  hashRatePassive: 0,
  level: 1,
  xp: 0, 
  claimedLevelRewards: [], 
  lastSync: Date.now(),
  currentBlockShares: 0,
  isPremium: false,
  premiumExpiry: null,
  inventory: {},
  hasGlowAvatar: false,
  hasGlowName: false,
  lastDailyBonusClaim: null,
  completedTasks: [],
  referrals: 0, // RESET TO 0
  referralEarnings: 0, // RESET TO 0
  purchasedThemes: ['NEON'],
};

export const INITIAL_NETWORK_STATE: NetworkState = {
  blockHeight: 1,
  blockReward: INITIAL_BLOCK_REWARD,
  difficulty: 1000, // GENESIS DIFFICULTY
  currentBlockProgress: 0,
  networkHashRate: 0, 
  lastBlockTime: Date.now(),
  epochStartTime: Date.now(), 
  totalMined: 0,   
  totalTonSpent: 0, 
  adminTreasury: 0, // TON
  adminTreasuryNRC: 0, // NRC
  liquidityPoolTON: 0, 
  rewardPool: 0, // NRC
  isMaintenance: false, 
  
  // New Structured History
  miningHistory: INITIAL_MINING_HISTORY,
  priceHistory: INITIAL_PRICE_HISTORY,

  liquidityRatio: 0.13,        
  rewardWinnerPercent: 1.0,   // Legacy
  rewardPoolFeePercent: 0.10,   // 10% of block reward -> reward pool
  rewardSharedPoolPercent: 0.20, // 20% of block reward -> shared among all miners
  rewardCloserBonusPercent: 0.70, // 70% of block reward -> bonus for block closer
  
  dailyBonusAmount: 100,

  casinoJackpot: 1000,          
  casinoJackpotFeedRate: 0.05,  
  casinoSlotWinRate: 0.35,      
  casinoLotteryWinRate: 0.30,
  
  onlineUsers: 0,
  totalUsers: 0,
  dailyBonusEligibleUsers: 0,
};

// --- SHOP CONFIGURATION (FIXED HASHRATES) ---

export const SHOP_ITEMS: ShopItem[] = [
  // 1. UPGRADES (Click Power)
  {
    id: 'click_v1',
    category: 'UPGRADES',
    name: { en: 'Click Overclock v1', ru: 'Усиление Клика v1' },
    description: { en: '+10 Hash/click', ru: '+10 Хэшей за клик' },
    baseCostTON: 0.1,
    baseCostNRC: 5,
    growthFactorTON: 0.15,
    growthFactorNRC: 0.50,
    effectType: 'CLICK',
    effectValue: 10,
    maxLevel: 10,
    icon: '🖱️'
  },
  {
    id: 'click_v2',
    category: 'UPGRADES',
    name: { en: 'Click Overclock v2', ru: 'Усиление Клика v2' },
    description: { en: '+50 Hash/click', ru: '+50 Хэшей за клик' },
    baseCostTON: 0.4,
    baseCostNRC: 15,
    growthFactorTON: 0.15,
    growthFactorNRC: 0.50,
    effectType: 'CLICK',
    effectValue: 50,
    maxLevel: 10,
    icon: '⚡'
  },
  {
    id: 'click_v3',
    category: 'UPGRADES',
    name: { en: 'Click Overclock v3', ru: 'Усиление Клика v3' },
    description: { en: '+100 Hash/click', ru: '+100 Хэшей за клик' },
    baseCostTON: 0.8,
    baseCostNRC: 30,
    growthFactorTON: 0.15,
    growthFactorNRC: 0.50,
    effectType: 'CLICK',
    effectValue: 100,
    maxLevel: 10,
    icon: '🔥'
  },

  // 2. MINERS (Passive Small)
  {
    id: 'miner_s1',
    category: 'MINERS',
    name: { en: 'Basic Node', ru: 'Базовая Нода' },
    description: { en: '100 H/s', ru: '100 Хэш/сек' },
    baseCostTON: 1,
    baseCostNRC: 50,
    growthFactorTON: 0.13,
    growthFactorNRC: 0.50,
    effectType: 'PASSIVE',
    effectValue: 100,
    maxLevel: 13,
    icon: '💾'
  },
  {
    id: 'miner_s2',
    category: 'MINERS',
    name: { en: 'Pro Node', ru: 'Про Нода' },
    description: { en: '500 H/s', ru: '500 Хэш/сек' },
    baseCostTON: 4.5,
    baseCostNRC: 225, // Derived approx
    growthFactorTON: 0.08,
    growthFactorNRC: 0.50,
    effectType: 'PASSIVE',
    effectValue: 500,
    maxLevel: 15,
    icon: '🖥️'
  },
  {
    id: 'miner_s3',
    category: 'MINERS',
    name: { en: 'Ultra Node', ru: 'Ультра Нода' },
    description: { en: '1 MH/s', ru: '1 Мегахеш/сек' },
    baseCostTON: 9,
    baseCostNRC: 450,
    growthFactorTON: 0.06,
    growthFactorNRC: 0.50,
    effectType: 'PASSIVE',
    effectValue: 1000000, // 1 MH = 1,000,000
    maxLevel: 21,
    icon: '💎'
  },

  // 3. FARMS (Passive Big)
  {
    id: 'farm_t1',
    category: 'FARMS',
    name: { en: 'Home Farm', ru: 'Домашняя Ферма' },
    description: { en: '5 MH/s', ru: '5 Мегахешей/сек' },
    baseCostTON: 15,
    baseCostNRC: 0,
    growthFactorTON: 0.15,
    growthFactorNRC: 0,
    effectType: 'PASSIVE',
    effectValue: 5000000, // 5 MH
    maxLevel: 30,
    icon: '🏗️'
  },
  {
    id: 'farm_t2',
    category: 'FARMS',
    name: { en: 'Garage Rack', ru: 'Гаражная Стойка' },
    description: { en: '10 MH/s', ru: '10 Мегахешей/сек' },
    baseCostTON: 25,
    baseCostNRC: 0,
    growthFactorTON: 0.15,
    growthFactorNRC: 0,
    effectType: 'PASSIVE',
    effectValue: 10000000, // 10 MH
    maxLevel: 25,
    icon: '🏭'
  },
  {
    id: 'farm_t3',
    category: 'FARMS',
    name: { en: 'Industrial Unit', ru: 'Пром. Юнит' },
    description: { en: '50 MH/s', ru: '50 Мегахешей/сек' },
    baseCostTON: 125,
    baseCostNRC: 0,
    growthFactorTON: 0, 
    growthFactorNRC: 0,
    effectType: 'PASSIVE',
    effectValue: 50000000, // 50 MH
    maxLevel: 20,
    icon: '🏢'
  },
  {
    id: 'farm_t4',
    category: 'FARMS',
    name: { en: 'Data Center', ru: 'Дата Центр' },
    description: { en: '100 MH/s', ru: '100 Мегахешей/сек' },
    baseCostTON: 200,
    baseCostNRC: 0,
    growthFactorTON: 0,
    growthFactorNRC: 0,
    effectType: 'PASSIVE',
    effectValue: 100000000, // 100 MH
    maxLevel: 15,
    icon: '🏙️'
  },
  {
    id: 'farm_t5',
    category: 'FARMS',
    name: { en: 'AI Cluster', ru: 'AI Кластер' },
    description: { en: '500 MH/s', ru: '500 Мегахешей/сек' },
    baseCostTON: 500,
    baseCostNRC: 0,
    growthFactorTON: 0,
    growthFactorNRC: 0,
    effectType: 'PASSIVE',
    effectValue: 500000000, // 500 MH
    maxLevel: 10,
    icon: '🧠'
  },
  {
    id: 'farm_t6',
    category: 'FARMS',
    name: { en: 'Quantum Nexus', ru: 'Квантовый Нексус' },
    description: { en: '1 GH/s', ru: '1 Гигахеш/сек' },
    baseCostTON: 800,
    baseCostNRC: 0,
    growthFactorTON: 0,
    growthFactorNRC: 0,
    effectType: 'PASSIVE',
    effectValue: 1000000000, // 1 GH = 1,000,000,000
    maxLevel: 5,
    icon: '⚛️'
  },

  // 4. STORE (Global, Roulette)
  {
    id: 'global_quantum',
    category: 'STORE',
    name: { en: 'Dark Matter PC', ru: 'Dark Matter PC' },
    description: { en: '1 GH/s (Global Ltd 100)', ru: '1 ГХ/с (Всего 100 шт)' },
    baseCostTON: 1800,
    baseCostNRC: 0,
    growthFactorTON: 0,
    growthFactorNRC: 0,
    effectType: 'GLOBAL_MINER',
    effectValue: 1000000000, // 1 GH
    maxLevel: 100, 
    globalLimit: 100,
    globalSold: 0, 
    icon: '🌌'
  },
  {
    id: 'roulette_spin',
    category: 'STORE',
    name: { en: 'Lucky Spin', ru: 'Рулетка Удачи' },
    description: { en: 'Win TON, NRC or Miners', ru: 'Выиграй TON, NRC или Майнеры' },
    baseCostTON: 0.5,
    baseCostNRC: 10,
    growthFactorTON: 0,
    growthFactorNRC: 0,
    effectType: 'ROULETTE',
    effectValue: 0,
    maxLevel: 999999,
    icon: '🎰'
  }
];

export const calculatePrice = (base: number, growth: number, level: number): number => {
  if (base === 0) return 0;
  return base * Math.pow(1 + growth, level);
};
