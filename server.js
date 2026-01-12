
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { createClient } from 'redis';
import { User } from './models/user.js';
import { NetworkState } from './models/network.js';

console.log('--- [NEUROCOIN BACKEND v4.2 - Production Ready] ---');
console.log('>>> Initializing Master Node with Redis...');

// --- CONSTANTS ---
const INITIAL_USER_STATE = { id: 'default_user_12345', username: 'Genesis_Miner', balanceNRC: 0, balanceTON: 0, energy: 2000, maxEnergy: 2000, hashRateClick: 1, hashRatePassive: 0, level: 1, xp: 0, claimedLevelRewards: [], lastSync: Date.now(), currentBlockShares: 0, isPremium: false, premiumExpiry: null, inventory: {}, hasGlowAvatar: false, hasGlowName: false, lastDailyBonusClaim: null, completedTasks: [], referrals: 0, referralEarnings: 0, purchasedThemes: ['NEON'] };
const SHOP_ITEMS = [ { id: 'click_v1', category: 'UPGRADES', name: { en: 'Click Overclock v1', ru: 'Усиление Клика v1' }, description: { en: '+10 Hash/click', ru: '+10 Хэшей за клик' }, baseCostTON: 0.1, baseCostNRC: 5, growthFactorTON: 0.15, growthFactorNRC: 0.50, effectType: 'CLICK', effectValue: 10, maxLevel: 10, icon: '🖱️' }, { id: 'click_v2', category: 'UPGRADES', name: { en: 'Click Overclock v2', ru: 'Усиление Клика v2' }, description: { en: '+50 Hash/click', ru: '+50 Хэшей за клик' }, baseCostTON: 0.4, baseCostNRC: 15, growthFactorTON: 0.15, growthFactorNRC: 0.50, effectType: 'CLICK', effectValue: 50, maxLevel: 10, icon: '⚡' }, { id: 'click_v3', category: 'UPGRADES', name: { en: 'Click Overclock v3', ru: 'Усиление Клика v3' }, description: { en: '+100 Hash/click', ru: '+100 Хэшей за клик' }, baseCostTON: 0.8, baseCostNRC: 30, growthFactorTON: 0.15, growthFactorNRC: 0.50, effectType: 'CLICK', effectValue: 100, maxLevel: 10, icon: '🔥' }, { id: 'miner_s1', category: 'MINERS', name: { en: 'Basic Node', ru: 'Базовая Нода' }, description: { en: '100 H/s', ru: '100 Хэш/сек' }, baseCostTON: 1, baseCostNRC: 50, growthFactorTON: 0.13, growthFactorNRC: 0.50, effectType: 'PASSIVE', effectValue: 100, maxLevel: 13, icon: '💾' }, { id: 'miner_s2', category: 'MINERS', name: { en: 'Pro Node', ru: 'Про Нода' }, description: { en: '500 H/s', ru: '500 Хэш/сек' }, baseCostTON: 4.5, baseCostNRC: 225, growthFactorTON: 0.08, growthFactorNRC: 0.50, effectType: 'PASSIVE', effectValue: 500, maxLevel: 15, icon: '🖥️' }, { id: 'miner_s3', category: 'MINERS', name: { en: 'Ultra Node', ru: 'Ультра Нода' }, description: { en: '1 MH/s', ru: '1 Мегахеш/сек' }, baseCostTON: 9, baseCostNRC: 450, growthFactorTON: 0.06, growthFactorNRC: 0.50, effectType: 'PASSIVE', effectValue: 1000000, maxLevel: 21, icon: '💎' }, { id: 'farm_t1', category: 'FARMS', name: { en: 'Home Farm', ru: 'Домашняя Ферма' }, description: { en: '5 MH/s', ru: '5 Мегахешей/сек' }, baseCostTON: 15, baseCostNRC: 0, growthFactorTON: 0.15, growthFactorNRC: 0, effectType: 'PASSIVE', effectValue: 5000000, maxLevel: 30, icon: '🏗️' }, { id: 'farm_t2', category: 'FARMS', name: { en: 'Garage Rack', ru: 'Гаражная Стойка' }, description: { en: '10 MH/s', ru: '10 Мегахешей/сек' }, baseCostTON: 25, baseCostNRC: 0, growthFactorTON: 0.15, growthFactorNRC: 0, effectType: 'PASSIVE', effectValue: 10000000, maxLevel: 25, icon: '🏭' }, { id: 'farm_t3', category: 'FARMS', name: { en: 'Industrial Unit', ru: 'Пром. Юнит' }, description: { en: '50 MH/s', ru: '50 Мегахешей/сек' }, baseCostTON: 125, baseCostNRC: 0, growthFactorTON: 0, growthFactorNRC: 0, effectType: 'PASSIVE', effectValue: 50000000, maxLevel: 20, icon: '🏢' }, { id: 'farm_t4', category: 'FARMS', name: { en: 'Data Center', ru: 'Дата Центр' }, description: { en: '100 MH/s', ru: '100 Мегахешей/сек' }, baseCostTON: 200, baseCostNRC: 0, growthFactorTON: 0, growthFactorNRC: 0, effectType: 'PASSIVE', effectValue: 100000000, maxLevel: 15, icon: '🏙️' }, { id: 'farm_t5', category: 'FARMS', name: { en: 'AI Cluster', ru: 'AI Кластер' }, description: { en: '500 MH/s', ru: '500 Мегахешей/сек' }, baseCostTON: 500, baseCostNRC: 0, growthFactorTON: 0, growthFactorNRC: 0, effectType: 'PASSIVE', effectValue: 500000000, maxLevel: 10, icon: '🧠' }, { id: 'farm_t6', category: 'FARMS', name: { en: 'Quantum Nexus', ru: 'Квантовый Нексус' }, description: { en: '1 GH/s', ru: '1 Гигахеш/сек' }, baseCostTON: 800, baseCostNRC: 0, growthFactorTON: 0, growthFactorNRC: 0, effectType: 'PASSIVE', effectValue: 1000000000, maxLevel: 5, icon: '⚛️' }, { id: 'global_quantum', category: 'STORE', name: { en: 'Dark Matter PC', ru: 'Dark Matter PC' }, description: { en: '1 GH/s (Global Ltd 100)', ru: '1 ГХ/с (Всего 100 шт)' }, baseCostTON: 1800, baseCostNRC: 0, growthFactorTON: 0, growthFactorNRC: 0, effectType: 'GLOBAL_MINER', effectValue: 1000000000, maxLevel: 100, globalLimit: 100, globalSold: 0, icon: '🌌' }, { id: 'roulette_spin', category: 'STORE', name: { en: 'Lucky Spin', ru: 'Рулетка Удачи' }, description: { en: 'Win TON, NRC or Miners', ru: 'Выиграй TON, NRC или Майнеры' }, baseCostTON: 0.5, baseCostNRC: 10, growthFactorTON: 0, growthFactorNRC: 0, effectType: 'ROULETTE', effectValue: 0, maxLevel: 999999, icon: '🎰' }];
let ALL_TASKS = [ { id: 'tg_chan', title: 'Join Official Channel', type: 'SOCIAL', reward: 500, link: 'https://t.me/neurocoin', imageUrl: 'https://cdn4.iconfinder.com/data/icons/social-media-flat-7/64/Social-media_Telegram-512.png' }, { id: 'tg_chat', title: 'Join Community Chat', type: 'SOCIAL', reward: 250, link: 'https://t.me/neurocoin_chat', imageUrl: 'https://cdn4.iconfinder.com/data/icons/social-messaging-ui-color-and-shapes-3/1778/11-512.png' }, { id: 'x_follow', title: 'Follow on X', type: 'SOCIAL', reward: 250, link: 'https://x.com', imageUrl: 'https://cdn4.iconfinder.com/data/icons/social-media-black-white-2/600/Twitter_x_logo-512.png' }];
const ADMIN_USER_IDS = ['7010848744', 'YOUR_TELEGRAM_ID_HERE', '123456789'];
const calculatePrice = (base, growth, level) => { if (base === 0) return 0; return base * Math.pow(1 + growth, level); };
const getLevelFromXP = (xp) => { const BASE = 500; if (xp < 0) xp = 0; let level = Math.floor(Math.pow(xp / BASE, 1/2)) + 1; if (level < 100) return level; level = Math.floor(Math.pow(xp / BASE, 1/3)) + 1; if (level < 1000) return level; level = Math.floor(Math.pow(xp / BASE, 1/4)) + 1; return level; };

// --- SERVER CONFIG ---
const PORT = process.env.PORT || 3000;
const TICK_RATE = 1000;
const PERSIST_RATE = 30000; // 30 seconds
const LEADERBOARD_UPDATE_RATE = 5000; // 5 seconds
const HISTORY_UPDATE_RATE = 60000; // 1 minute
const DB_URL = process.env.DB_URL || 'mongodb://localhost:27017/neurocoin';
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const ENERGY_REGEN_RATE = 2;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// --- SERVER SETUP ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*", methods: ["GET", "POST"] } });
app.use(express.static(path.join(__dirname, '../dist')));
const redisClient = createClient({ url: REDIS_URL });

// --- STATE VARIABLES ---
let networkState; 
const activeSockets = new Map(); 
let leaderboardCache = []; 
let lastHistoryUpdate = { hour: new Date().getHours(), day: new Date().getDay() };

// --- DB & REDIS CONNECTION ---
async function connectServices() {
    await mongoose.connect(DB_URL);
    console.log('>>> Successfully connected to MongoDB.');
    redisClient.on('error', err => console.error('[FATAL] Redis Client Error', err));
    await redisClient.connect();
    console.log('>>> Successfully connected to Redis.');
    await loadInitialData();
    startServer();
}

connectServices().catch(err => { console.error('[FATAL] Service connection failed:', err); process.exit(1); });

// --- DATA HANDLING ---
async function loadInitialData() {
    console.log('>>> Loading initial state from DB...');
    networkState = await NetworkState.findOne({ singleton: true });
    if (!networkState) {
        console.log('[DB] No network state found, creating genesis state...');
        networkState = new NetworkState();
        await networkState.save();
    }
    await redisClient.flushDB();
    console.log('[REDIS] Flushed Redis DB on startup.');
}

// --- CORE LOGIC ---
const recalculateUserStats = (inventory) => { let newClick = 1; let newPassive = 0; for (const [itemId, level] of Object.entries(inventory)) { const item = SHOP_ITEMS.find(i => i.id === itemId); if (item) { if (item.effectType === 'CLICK') { newClick += item.effectValue * level; } else if (item.effectType === 'PASSIVE' || item.effectType === 'GLOBAL_MINER') { newPassive += item.effectValue * level; } } } return { hashRateClick: newClick, hashRatePassive: newPassive }; };

async function mineBlock(winnerSocketId = null) {
    networkState.blockHeight++;
    networkState.totalMined += networkState.blockReward;
    networkState.currentBlockProgress -= networkState.difficulty;
    networkState.lastBlockTime = Date.now();
    networkState.difficulty = Math.floor(networkState.difficulty * 1.005);
    console.log(`[BLOCK] Mined! #${networkState.blockHeight}. Difficulty: ${networkState.difficulty}`);
    
    const blockReward = networkState.blockReward;
    const winnerUserId = winnerSocketId ? activeSockets.get(winnerSocketId) : null;
    const allMiners = await User.find({ currentBlockShares: { $gt: 0 } });

    if (allMiners.length === 0) { networkState.rewardPool += blockReward; return; }

    const closerBonusAmount = blockReward * (networkState.rewardCloserBonusPercent || 0.70);
    const sharedPoolAmount = blockReward * (networkState.rewardSharedPoolPercent || 0.20);
    const rewardPoolFeeAmount = blockReward * (networkState.rewardPoolFeePercent || 0.10);
    networkState.rewardPool += rewardPoolFeeAmount;
    
    const bulkOps = [];
    let totalShares = allMiners.reduce((sum, p) => sum + p.currentBlockShares, 0);

    if (totalShares > 0) {
        for (const miner of allMiners) {
            let totalRewardForMiner = (miner.currentBlockShares / totalShares) * sharedPoolAmount;
            if (winnerUserId && miner.id === winnerUserId) {
                totalRewardForMiner += closerBonusAmount;
                io.to(winnerSocketId).emit('block_mined_by_you');
            }
            bulkOps.push({ updateOne: { filter: { id: miner.id }, update: { $inc: { balanceNRC: totalRewardForMiner }, $set: { currentBlockShares: 0 } } } });
        }
    } else {
         allMiners.forEach(miner => bulkOps.push({ updateOne: { filter: { id: miner.id }, update: { $set: { currentBlockShares: 0 } } } }));
    }

    if(bulkOps.length > 0) {
        await User.bulkWrite(bulkOps);
        for (const op of bulkOps) {
             const userId = op.updateOne.filter.id;
             if (Array.from(activeSockets.values()).includes(userId)) {
                 const increment = op.updateOne.update.$inc.balanceNRC || 0;
                 const newBalance = await redisClient.hIncrByFloat(`user:${userId}`, 'balanceNRC', increment);
                 await redisClient.hSet(`user:${userId}`, 'currentBlockShares', '0');
                 await redisClient.zAdd('leaderboard:nrc', { score: newBalance, value: userId });
             }
        }
    }
    io.emit('network_tick', { ...networkState.toObject(), leaderboard: leaderboardCache });
}

// --- GAME LOOP ---
function startGameLoops() {
    console.log('>>> Starting game & persistence loops...');

    setInterval(async () => {
        try {
            const onlineUserIds = Array.from(activeSockets.values());
            if (onlineUserIds.length === 0) {
                networkState.networkHashRate = 0;
                io.emit('network_tick', { ...networkState.toObject(), leaderboard: leaderboardCache });
                return;
            }
            const now = Date.now();
            let totalPassiveHashrate = 0;
            for (const userId of onlineUserIds) {
                const userKey = `user:${userId}`;
                const userCache = await redisClient.hGetAll(userKey);
                if (!userCache.lastSync) continue;
                const deltaSeconds = (now - parseInt(userCache.lastSync)) / 1000;
                const newEnergy = Math.min(parseInt(userCache.maxEnergy), parseFloat(userCache.energy) + (ENERGY_REGEN_RATE * deltaSeconds));
                await redisClient.hSet(userKey, 'energy', newEnergy.toString());
                const passiveRate = parseFloat(userCache.hashRatePassive) || 0;
                if (passiveRate > 0) {
                    const passiveHashes = passiveRate * deltaSeconds;
                    totalPassiveHashrate += passiveRate;
                    await redisClient.hIncrByFloat(userKey, 'xp', passiveHashes);
                    await redisClient.hIncrByFloat(userKey, 'currentBlockShares', passiveHashes);
                }
                 await redisClient.hSet(userKey, 'lastSync', now.toString());
            }
            networkState.networkHashRate = Math.max(1, totalPassiveHashrate);
            networkState.currentBlockProgress += networkState.networkHashRate * (TICK_RATE / 1000);
            if (networkState.currentBlockProgress >= networkState.difficulty) {
                await mineBlock();
            }
            io.emit('network_tick', { ...networkState.toObject(), leaderboard: leaderboardCache, onlineUsers: onlineUserIds.length });
            for (const [socketId, userId] of activeSockets.entries()) {
                const user = await redisClient.hGetAll(`user:${userId}`);
                io.to(socketId).emit('update_user_profile', user);
            }
        } catch (error) { console.error('[FATAL] CRASH IN GAME LOOP:', error); }
    }, TICK_RATE);
    
    setInterval(async () => {
        try {
            if (networkState.isModified()) { await networkState.save(); }
            const onlineUserIds = Array.from(activeSockets.values());
            if (onlineUserIds.length === 0) return;
            const bulkOps = [];
            for (const userId of onlineUserIds) {
                const userCache = await redisClient.hGetAll(`user:${userId}`);
                const updateData = {};
                for (const key in userCache) {
                   if (key === 'inventory') { updateData[key] = JSON.parse(userCache[key] || '{}'); continue; }
                   const schemaType = User.schema.path(key);
                   if (schemaType instanceof mongoose.Schema.Types.Number) { updateData[key] = parseFloat(userCache[key]); } 
                   else if (schemaType instanceof mongoose.Schema.Types.Boolean) { updateData[key] = userCache[key] === 'true'; } 
                   else { updateData[key] = userCache[key]; }
                }
                bulkOps.push({ updateOne: { filter: { id: userId }, update: { $set: updateData } } });
            }
            if (bulkOps.length > 0) { await User.bulkWrite(bulkOps); console.log(`[DB] Persisted ${bulkOps.length} active user(s) from Redis to MongoDB.`); }
        } catch (err) { console.error('[ERROR] Failed to persist data from Redis:', err); }
    }, PERSIST_RATE);

    setInterval(async () => {
        try {
            const topUserIds = await redisClient.zRangeWithScores('leaderboard:nrc', 0, 19, { REV: true });
            const userPromises = topUserIds.map(async ({ value: userId, score: balanceNRC }) => {
                const user = await redisClient.hGetAll(`user:${userId}`);
                return { id: userId, username: user.username, balanceNRC: balanceNRC, hashrate: (parseFloat(user.hashRatePassive) || 0) + (parseFloat(user.hashRateClick) || 0), isPremium: user.isPremium === 'true' };
            });
            const topUsers = await Promise.all(userPromises);
            leaderboardCache = topUsers.map((user, index) => ({ ...user, rank: index + 1, isWhale: index < 3 }));
        } catch (err) { console.error('[ERROR] Failed to update leaderboard from Redis:', err); }
    }, LEADERBOARD_UPDATE_RATE);

    setInterval(async () => {
        try {
            const now = new Date();
            const currentHour = now.getHours();
            const currentDay = now.getDay();
            const currentPrice = networkState.totalMined > 0 ? (networkState.liquidityPoolTON / networkState.totalMined) : 0;
            networkState.miningHistory.hour.shift();
            networkState.miningHistory.hour.push(networkState.networkHashRate);
            networkState.priceHistory.hour.shift();
            networkState.priceHistory.hour.push(currentPrice);
            if (currentHour !== lastHistoryUpdate.hour) {
                const avgMiningHour = networkState.miningHistory.hour.reduce((a, b) => a + b, 0) / (networkState.miningHistory.hour.length || 1);
                const avgPriceHour = networkState.priceHistory.hour.reduce((a, b) => a + b, 0) / (networkState.priceHistory.hour.length || 1);
                networkState.miningHistory.day.shift();
                networkState.miningHistory.day.push(avgMiningHour);
                networkState.priceHistory.day.shift();
                networkState.priceHistory.day.push(avgPriceHour);
                lastHistoryUpdate.hour = currentHour;
            }
            if (currentDay !== lastHistoryUpdate.day && currentHour === 0) {
                const avgMiningDay = networkState.miningHistory.day.reduce((a, b) => a + b, 0) / (networkState.miningHistory.day.length || 1);
                const avgPriceDay = networkState.priceHistory.day.reduce((a, b) => a + b, 0) / (networkState.priceHistory.day.length || 1);
                networkState.miningHistory.week.shift();
                networkState.miningHistory.week.push(avgMiningDay);
                networkState.priceHistory.week.shift();
                networkState.priceHistory.week.push(avgPriceDay);
                lastHistoryUpdate.day = currentDay;
            }
            networkState.markModified('miningHistory');
            networkState.markModified('priceHistory');
        } catch (err) { console.error('[ERROR] History Loop failed:', err); }
    }, HISTORY_UPDATE_RATE);
}

// --- SOCKET HANDLERS ---
io.on('connection', (socket) => {
    console.log(`[CONNECT] User connected: ${socket.id}`);
    
    socket.on('user_connect', async (tgUser) => {
        if (!tgUser || !tgUser.id) return;
        const userId = tgUser.id.toString();
        activeSockets.set(socket.id, userId);

        let userProfile = await User.findOne({ id: userId });
        if (!userProfile) {
            userProfile = new User({ ...INITIAL_USER_STATE, id: userId, username: tgUser.username || `user_${userId}`, photoUrl: tgUser.photo_url });
            await userProfile.save();
            await redisClient.zAdd('leaderboard:nrc', { score: 0, value: userId });
        } else {
            await redisClient.zAdd('leaderboard:nrc', { score: userProfile.balanceNRC || 0, value: userId });
        }
        
        const userObject = userProfile.toObject();
        const redisUser = {};
        for(const key in userObject) { 
            if(key === 'inventory') { redisUser[key] = JSON.stringify(Object.fromEntries(userObject[key] || new Map())); continue; }
            if(userObject[key] !== null && userObject[key] !== undefined) redisUser[key] = userObject[key].toString(); 
        }
        await redisClient.hSet(`user:${userId}`, redisUser);
        
        const totalUsers = await User.countDocuments();
        networkState.totalUsers = totalUsers;

        socket.emit('init_state', { userProfile: userObject, networkState: { ...networkState.toObject(), leaderboard: leaderboardCache, onlineUsers: activeSockets.size, totalUsers }, allTasks: ALL_TASKS });
    });

    socket.on('user_action', async (action) => {
        const userId = activeSockets.get(socket.id);
        if (!userId) return;
        const userKey = `user:${userId}`;
        
        switch (action.type) {
            case 'TAP':
                const energy = parseFloat(await redisClient.hGet(userKey, 'energy'));
                if (energy >= 1) {
                    await redisClient.hIncrBy(userKey, 'energy', -1);
                    const clickPower = parseFloat(await redisClient.hGet(userKey, 'hashRateClick'));
                    const newXp = await redisClient.hIncrByFloat(userKey, 'xp', clickPower);
                    await redisClient.hIncrByFloat(userKey, 'currentBlockShares', clickPower);
                    networkState.currentBlockProgress += clickPower;
                    
                    const newLevel = getLevelFromXP(newXp);
                    const currentLevel = parseInt(await redisClient.hGet(userKey, 'level'));
                    if (newLevel > currentLevel) {
                        await redisClient.hSet(userKey, 'level', newLevel);
                    }
                    
                    if (networkState.currentBlockProgress >= networkState.difficulty) {
                        await mineBlock(socket.id);
                    }
                }
                break;
            case 'BUY_ITEM':
                const { itemId, currency } = action.payload;
                const item = SHOP_ITEMS.find(i => i.id === itemId);
                if (!item) break;
                
                const inventoryStr = await redisClient.hGet(userKey, 'inventory');
                const inventory = JSON.parse(inventoryStr || '{}');
                const currentLevel = inventory[itemId] || 0;
                
                if (currentLevel >= item.maxLevel) { socket.emit('notification', 'Max level reached'); break; }

                if (currency === 'TON') {
                    const priceTON = calculatePrice(item.baseCostTON, item.growthFactorTON, currentLevel);
                    const balanceTON = parseFloat(await redisClient.hGet(userKey, 'balanceTON'));
                    if (balanceTON < priceTON) { socket.emit('notification', 'Insufficient TON'); break; }
                    await redisClient.hIncrByFloat(userKey, 'balanceTON', -priceTON);
                    networkState.totalTonSpent += priceTON;
                    networkState.liquidityPoolTON += priceTON;
                } else {
                    const priceNRC = calculatePrice(item.baseCostNRC, item.growthFactorNRC, currentLevel);
                    const balanceNRC = parseFloat(await redisClient.hGet(userKey, 'balanceNRC'));
                    if (balanceNRC < priceNRC) { socket.emit('notification', 'Insufficient NRC'); break; }
                    const newBalance = await redisClient.hIncrByFloat(userKey, 'balanceNRC', -priceNRC);
                    await redisClient.zAdd('leaderboard:nrc', { score: newBalance, value: userId });
                    networkState.rewardPool += priceNRC;
                }
                
                inventory[itemId] = currentLevel + 1;
                const { hashRateClick, hashRatePassive } = recalculateUserStats(inventory);
                await redisClient.hSet(userKey, { 'inventory': JSON.stringify(inventory), 'hashRateClick': hashRateClick, 'hashRatePassive': hashRatePassive });
                socket.emit('notification', 'Purchase Successful!');
                break;

            case 'CLAIM_DAILY':
                const lastClaim = parseInt(await redisClient.hGet(userKey, 'lastDailyBonusClaim')) || 0;
                if (Date.now() - lastClaim < ONE_DAY_MS) { socket.emit('notification', 'Already claimed today'); break; }
                if (networkState.rewardPool < networkState.dailyBonusAmount) { socket.emit('notification', 'Reward pool is empty'); break; }

                networkState.rewardPool -= networkState.dailyBonusAmount;
                const newBalance = await redisClient.hIncrByFloat(userKey, 'balanceNRC', networkState.dailyBonusAmount);
                await redisClient.hSet(userKey, 'lastDailyBonusClaim', Date.now());
                await redisClient.zAdd('leaderboard:nrc', { score: newBalance, value: userId });
                socket.emit('notification', `+${networkState.dailyBonusAmount} NRC claimed!`);
                break;

            case 'COMPLETE_TASK':
                const { taskId } = action.payload;
                const completedTasksStr = await redisClient.hGet(userKey, 'completedTasks') || '[]';
                const completedTasks = JSON.parse(completedTasksStr);
                if (completedTasks.includes(taskId)) break;
                
                const task = ALL_TASKS.find(t => t.id === taskId);
                if (task) {
                    completedTasks.push(taskId);
                    const newBalance = await redisClient.hIncrByFloat(userKey, 'balanceNRC', task.reward);
                    await redisClient.hSet(userKey, 'completedTasks', JSON.stringify(completedTasks));
                    await redisClient.zAdd('leaderboard:nrc', { score: newBalance, value: userId });
                    socket.emit('notification', `Task complete! +${task.reward} NRC`);
                }
                break;
        }
    });

    socket.on('disconnect', async () => {
        const userId = activeSockets.get(socket.id);
        if (userId) {
            const userCache = await redisClient.hGetAll(`user:${userId}`);
             if (Object.keys(userCache).length > 0) {
                const updateData = {};
                for (const key in userCache) {
                    if (key === 'inventory') { updateData[key] = JSON.parse(userCache[key] || '{}'); continue; }
                    const schemaType = User.schema.path(key);
                    if (schemaType instanceof mongoose.Schema.Types.Number) updateData[key] = parseFloat(userCache[key]);
                    else if (schemaType instanceof mongoose.Schema.Types.Boolean) updateData[key] = userCache[key] === 'true';
                    else updateData[key] = userCache[key];
                }
                await User.updateOne({ id: userId }, { $set: updateData });
                console.log(`[DISCONNECT] Persisted final state for user ${userId}.`);
             }
        }
        activeSockets.delete(socket.id);
        console.log(`[DISCONNECT] User disconnected: ${socket.id}`);
    });
});

// --- START SERVER & LOOPS ---
function startServer() {
    startGameLoops();
    app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../dist', 'index.html')));
    httpServer.listen(PORT, '0.0.0.0', () => {
        console.log('----------------------------------------------------');
        console.log(`🚀 NEUROCOIN MASTER NODE v4.2 IS ONLINE on port ${PORT}`);
        console.log('----------------------------------------------------');
    });
}