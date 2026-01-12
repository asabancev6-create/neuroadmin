
import { NetworkState } from '../types';
import { 
  TARGET_BLOCK_TIME, 
  INITIAL_BLOCK_REWARD, 
  HALVING_INTERVAL, 
  DIFFICULTY_ADJUSTMENT_INTERVAL 
} from '../constants';

// --- LEVELING LOGIC ---

export const getXPForLevel = (level: number): number => {
  if (level <= 1) return 0;
  const BASE = 500;
  if (level < 100) return BASE * Math.pow(level - 1, 2);
  if (level < 1000) return BASE * Math.pow(level - 1, 3);
  return BASE * Math.pow(level - 1, 4);
};

export const getLevelFromXP = (xp: number): number => {
  const BASE = 500;
  let level = Math.floor(Math.pow(xp / BASE, 1/2)) + 1;
  if (level < 100) return level;
  level = Math.floor(Math.pow(xp / BASE, 1/3)) + 1;
  if (level < 1000) return level;
  level = Math.floor(Math.pow(xp / BASE, 1/4)) + 1;
  return level;
};

// --- STRICT BITCOIN DIFFICULTY FORMULA ---

export const calculateNewDifficulty = (
  currentDifficulty: number,
  timeTakenMs: number,
  expectedTimeMs: number
): number => {
  // Protect against division by zero (impossible speed)
  // If timeTakenMs is 0, we treat it as 1ms to generate max possible difficulty jump
  const safeTimeTaken = Math.max(1, timeTakenMs); 

  // The Ratio: If we expected 100 hours but took 1 hour, Ratio is 100.
  // Difficulty should become 100x harder.
  const adjustmentRatio = expectedTimeMs / safeTimeTaken;

  // Pure logic: New Difficulty = Old Difficulty * Ratio
  let newDifficulty = Math.floor(currentDifficulty * adjustmentRatio);
  
  // Floor check: Difficulty cannot go below 1 (or a reasonable minimum to prevent bugs)
  return Math.max(100, newDifficulty); 
};

// --- NETWORK SYNC LOGIC (The Miner) ---

export const syncNetworkState = (
  currentState: NetworkState,
  timeElapsedMs: number
): { newState: NetworkState; blocksMined: number } => {
  
  let tempState = { ...currentState };
  let blocksFound = 0;

  // Calculate Hash Power for this tick
  const networkRate = Math.max(1, tempState.networkHashRate);
  
  // Hashes available to spend in this "tick" (e.g. 200ms)
  let hashesAvailable = networkRate * (timeElapsedMs / 1000);
  
  // We track time purely based on system clock in the App loop, 
  // but here we just process the "work" done.
  // The crucial part is adjusting difficulty EXACTLY at the boundary.

  // Loop as long as we have enough hashes to find the next block
  while (true) {
    const hashesToNextBlock = tempState.difficulty - tempState.currentBlockProgress;

    if (hashesAvailable >= hashesToNextBlock) {
      // 1. Mine the Block
      hashesAvailable -= hashesToNextBlock;
      tempState.currentBlockProgress = 0;
      tempState.blockHeight++;
      blocksFound++;
      
      // 2. Handle Halving (Every 130,000 blocks)
      if (tempState.blockHeight % HALVING_INTERVAL === 0) {
          const halvings = Math.floor(tempState.blockHeight / HALVING_INTERVAL);
          tempState.blockReward = INITIAL_BLOCK_REWARD / Math.pow(2, halvings);
      }

      // 3. Handle Difficulty Adjustment (Every 1300 blocks)
      if (tempState.blockHeight % DIFFICULTY_ADJUSTMENT_INTERVAL === 0) {
        const now = Date.now();
        
        // Time taken for the last 1300 blocks
        // We assume 'now' is close enough because the loop happens inside a small tick (200ms)
        const timeTaken = now - tempState.epochStartTime;
        
        // Target: 1300 blocks * 6 minutes (in ms)
        const expectedTime = DIFFICULTY_ADJUSTMENT_INTERVAL * TARGET_BLOCK_TIME;
        
        // Recalculate
        const newDifficulty = calculateNewDifficulty(tempState.difficulty, timeTaken, expectedTime);
        
        // Apply
        tempState.difficulty = newDifficulty;
        tempState.epochStartTime = now; // Start new epoch
        
        // CRITICAL: If difficulty spiked massively, 'hashesAvailable' might now be 
        // tiny compared to the new difficulty. The loop handles this naturally 
        // (hashesAvailable < hashesToNextBlock -> break).
      }

    } else {
      // Not enough hashes to finish this block
      tempState.currentBlockProgress += hashesAvailable;
      hashesAvailable = 0;
      break; // Exit loop
    }
  }

  tempState.lastBlockTime = Date.now();

  return { newState: tempState, blocksMined: blocksFound };
};

export const formatHashrate = (hashes: number): string => {
  if (!hashes || hashes === 0) return '0 H/s';
  if (hashes >= 1000000000000000) return (hashes / 1000000000000000).toFixed(2) + ' Q+ H/s'; // PetaHash (Deep Quantum)
  if (hashes >= 1000000000000) return (hashes / 1000000000000).toFixed(2) + ' QH/s'; // TeraHash (Quantum)
  if (hashes >= 1000000000) return (hashes / 1000000000).toFixed(2) + ' GH/s';
  if (hashes >= 1000000) return (hashes / 1000000).toFixed(2) + ' MH/s';
  if (hashes >= 1000) return (hashes / 1000).toFixed(2) + ' KH/s';
  return Math.floor(hashes) + ' H/s';
};

export const formatDifficulty = (hashes: number): string => {
  if (!hashes || hashes === 0) return '0 H';
  if (hashes >= 1000000000000000) return (hashes / 1000000000000000).toFixed(2) + ' Q+ H'; // PetaHash
  if (hashes >= 1000000000000) return (hashes / 1000000000000).toFixed(2) + ' QH'; // TeraHash
  if (hashes >= 1000000000) return (hashes / 1000000000).toFixed(2) + ' GH';
  if (hashes >= 1000000) return (hashes / 1000000).toFixed(2) + ' MH';
  if (hashes >= 1000) return (hashes / 1000).toFixed(2) + ' KH';
  return Math.floor(hashes) + ' H';
};