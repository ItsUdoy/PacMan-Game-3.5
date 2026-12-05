import { GHOST_REWARD_TARGET, MAX_LIVES } from './GameConfig';

export const SCORE_VALUES = {
  FOOD: 10,
  POWER_PELLET: 50,
  GHOST_FIRST: 200,
  GHOST_SECOND: 400,
  GHOST_THIRD_OR_MORE: 800,
} as const;

export interface GhostRewardResult {
  scoreDelta: number;
  nextGhostEatenCounter: number;
  nextLives: number;
  extraHeartAwarded: boolean;
}

/**
 * Exact Java awardGhostReward() logic:
 * - Increments ghostEatenCounter
 * - Awards 200 (1st), 400 (2nd), 800 (3rd+)
 * - When ghostEatenCounter >= 3: grants +1 life if lives < 5, increments extraHeartsAwarded, resets counter to 0
 */
export function computeGhostReward(ghostEatenCounter: number, lives: number): GhostRewardResult {
  const nextCount = ghostEatenCounter + 1;
  let scoreDelta: number = SCORE_VALUES.GHOST_FIRST;
  if (nextCount === 2) {
    scoreDelta = SCORE_VALUES.GHOST_SECOND;
  } else if (nextCount >= 3) {
    scoreDelta = SCORE_VALUES.GHOST_THIRD_OR_MORE;
  }

  let nextLives = lives;
  let extraHeartAwarded = false;
  let finalCounter = nextCount;

  if (nextCount >= GHOST_REWARD_TARGET) {
    if (lives < MAX_LIVES) {
      nextLives = lives + 1;
      extraHeartAwarded = true;
    }
    finalCounter = 0;
  }

  return {
    scoreDelta,
    nextGhostEatenCounter: finalCounter,
    nextLives,
    extraHeartAwarded,
  };
}
