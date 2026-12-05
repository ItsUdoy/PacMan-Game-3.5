import { describe, expect, it } from 'vitest';
import {
  FRIGHTEN_TICKS,
  MAPS,
  MAX_LIVES,
  STARTING_LIVES,
  TILE,
  getGhostSpeedMultiplier,
} from '../GameConfig';
import { GameEngine } from '../GameEngine';
import { chooseGhostDirection } from '../GhostAI';
import { computeGhostReward, SCORE_VALUES } from '../Scoring';
import type { GhostState, TileValue } from '../../types/game';

class MemoryStorage implements Storage {
  private data = new Map<string, string>();
  get length(): number {
    return this.data.size;
  }
  clear(): void {
    this.data.clear();
  }
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  key(index: number): string | null {
    return Array.from(this.data.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

describe('GameConfig & Difficulty', () => {
  it('has all three exact original maps with expected dimensions', () => {
    expect(MAPS.length).toBe(3);
    expect(MAPS[0].length).toBe(15);
    expect(MAPS[0][0].length).toBe(38);
    expect(MAPS[1].length).toBe(13);
    expect(MAPS[1][0].length).toBe(42);
    expect(MAPS[2].length).toBe(13);
    expect(MAPS[2][0].length).toBe(42);
  });

  it('scales ghost speed multiplier by difficulty and mazesCleared up to 1.85', () => {
    expect(getGhostSpeedMultiplier(0, 0)).toBeCloseTo(1.0);
    expect(getGhostSpeedMultiplier(1, 0)).toBeCloseTo(1.08);
    expect(getGhostSpeedMultiplier(2, 0)).toBeCloseTo(1.18);
    expect(getGhostSpeedMultiplier(1, 3)).toBeCloseTo(1.26);
    expect(getGhostSpeedMultiplier(2, 20)).toBe(1.85);
  });
});

describe('Scoring & Extra Heart System', () => {
  it('awards 200, 400, 800 and grants +1 extra heart on 3rd ghost up to max 5 lives', () => {
    const first = computeGhostReward(0, 3);
    expect(first).toEqual({
      scoreDelta: 200,
      nextGhostEatenCounter: 1,
      nextLives: 3,
      extraHeartAwarded: false,
    });

    const second = computeGhostReward(first.nextGhostEatenCounter, first.nextLives);
    expect(second).toEqual({
      scoreDelta: 400,
      nextGhostEatenCounter: 2,
      nextLives: 3,
      extraHeartAwarded: false,
    });

    const third = computeGhostReward(second.nextGhostEatenCounter, second.nextLives);
    expect(third).toEqual({
      scoreDelta: 800,
      nextGhostEatenCounter: 0,
      nextLives: 4,
      extraHeartAwarded: true,
    });

    // At MAX_LIVES (5), does not exceed 5
    const capped = computeGhostReward(2, MAX_LIVES);
    expect(capped.nextLives).toBe(MAX_LIVES);
    expect(capped.extraHeartAwarded).toBe(false);
    expect(capped.nextGhostEatenCounter).toBe(0);
  });
});

describe('GhostAI', () => {
  it('never reverses unless at a dead end and supports 50% chase vs 50% random', () => {
    const map: TileValue[][] = [
      [1, 1, 1, 1, 1],
      [1, 0, 0, 0, 1],
      [1, 1, 0, 1, 1],
      [1, 1, 1, 1, 1],
    ];
    const ghost: GhostState = {
      id: 'red',
      fallbackColor: '#FF0000',
      initialCol: 2,
      initialRow: 1,
      col: 2,
      row: 1,
      targetCol: 2,
      targetRow: 1,
      dirX: 0,
      dirY: -1, // was moving up, so reverse would be (0, 1)
      x: 50,
      y: 30,
      speed: 1.6,
      frightened: false,
      consumedThisFrame: false,
    };

    // Chase mode (rng < 0.5) toward pacman on the right (col 3)
    const chaseDir = chooseGhostDirection(ghost, map, 20, { x: 70, y: 30 }, () => 0.1);
    expect(chaseDir).toEqual({ dx: 1, dy: 0 });

    // Random mode (rng >= 0.5) picks among non-reversing options [left, right]
    const randDir = chooseGhostDirection(ghost, map, 20, { x: 70, y: 30 }, () => 0.6);
    expect(randDir).not.toEqual({ dx: 0, dy: 1 });
  });

  it('turns around at a dead end when no other option exists', () => {
    const deadEndMap: TileValue[][] = [
      [1, 1, 1],
      [1, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
    ];
    const ghost: GhostState = {
      id: 'red',
      fallbackColor: '#FF0000',
      initialCol: 1,
      initialRow: 1,
      col: 1,
      row: 1,
      targetCol: 1,
      targetRow: 1,
      dirX: 0,
      dirY: -1,
      x: 30,
      y: 30,
      speed: 1.6,
      frightened: false,
      consumedThisFrame: false,
    };

    const dir = chooseGhostDirection(ghost, deadEndMap, 20, { x: 30, y: 50 }, () => 0.2);
    expect(dir).toEqual({ dx: 0, dy: 1 });
  });
});

describe('GameEngine Gameplay Flow', () => {
  it('moves Pac-Man, blocks walls, queues turns, and eats food and power pellets', () => {
    const storage = new MemoryStorage();
    const events: string[] = [];
    const engine = new GameEngine({
      storage,
      rng: () => 0.9,
      audio: {
        onWaka: () => events.push('waka'),
        onPowerPellet: () => events.push('power'),
        onEatGhost: () => events.push('eatGhost'),
        onDeath: () => events.push('death'),
        onMazeCleared: () => events.push('clear'),
      },
    });

    engine.startNewGame(0, 1, 'UDOY');
    expect(engine.lives).toBe(STARTING_LIVES);
    expect(engine.playerName).toBe('UDOY');

    // Attempt to move down into wall at row 14 from (18, 13): should stay blocked
    const startY = engine.pacman.y;
    engine.setNextDirection(0, 1);
    engine.step();
    expect(engine.pacman.y).toBe(startY);

    // Move right along row 13
    engine.setNextDirection(1, 0);
    for (let i = 0; i < 15; i++) {
      engine.step();
    }
    expect(engine.pacman.facing).toBe('right');
    expect(engine.score).toBeGreaterThanOrEqual(SCORE_VALUES.FOOD);
    expect(events).toContain('waka');

    // Place Pac-Man right next to a power pellet and step onto it
    engine.currentMap[1][1] = TILE.POWER;
    engine.pacman.x = 1 * engine.tileSize + engine.tileSize / 2;
    engine.pacman.y = 1 * engine.tileSize + engine.tileSize / 2;
    engine.pacman.dirX = 0;
    engine.pacman.dirY = 0;
    engine.step();

    expect(engine.frightenTimer).toBe(FRIGHTEN_TICKS);
    expect(engine.ghosts.every((g) => g.frightened)).toBe(true);
    expect(events).toContain('power');
  });

  it('handles eating 3 frightened ghosts for +1 extra heart and persists counter across power expiry', () => {
    const storage = new MemoryStorage();
    const engine = new GameEngine({ storage, rng: () => 0.9 });
    engine.startNewGame(0, 1, 'TESTER');

    // Frighten ghosts and place 2 ghosts directly on Pac-Man
    engine.frightenTimer = FRIGHTEN_TICKS;
    engine.ghosts[0].frightened = true;
    engine.ghosts[0].x = engine.pacman.x;
    engine.ghosts[0].y = engine.pacman.y;
    engine.ghosts[0].targetCol = 18;
    engine.ghosts[0].targetRow = 13;

    engine.ghosts[1].frightened = true;
    engine.ghosts[1].x = engine.pacman.x;
    engine.ghosts[1].y = engine.pacman.y;
    engine.ghosts[1].targetCol = 18;
    engine.ghosts[1].targetRow = 13;

    engine.step();
    expect(engine.ghostEatenCounter).toBe(2);
    // Includes +10 from spawn tile (18, 13) food on first step
    expect(engine.score).toBe(10 + 200 + 400);
    expect(engine.lives).toBe(3);

    // Expire power food, counter should persist
    engine.frightenTimer = 1;
    engine.step();
    expect(engine.frightenTimer).toBe(0);
    expect(engine.ghostEatenCounter).toBe(2);

    // Eat 3rd ghost during next power food -> grants +1 life and resets counter
    engine.frightenTimer = FRIGHTEN_TICKS;
    engine.ghosts[2].frightened = true;
    engine.ghosts[2].x = engine.pacman.x;
    engine.ghosts[2].y = engine.pacman.y;
    engine.ghosts[2].targetCol = 18;
    engine.ghosts[2].targetRow = 13;

    engine.step();
    expect(engine.ghostEatenCounter).toBe(0);
    expect(engine.lives).toBe(4);
    expect(engine.extraHeartsAwarded).toBe(1);
    expect(engine.score).toBe(10 + 200 + 400 + 800);
  });

  it('advances to next maze when all food & power pellets are cleared', () => {
    const storage = new MemoryStorage();
    const engine = new GameEngine({ storage, rng: () => 0.9 });
    engine.startNewGame(0, 1, 'JUNAED');

    // Clear all food/power except tile at Pac-Man position
    for (let r = 0; r < engine.rows; r++) {
      for (let c = 0; c < engine.cols; c++) {
        if (engine.currentMap[r][c] === TILE.FOOD || engine.currentMap[r][c] === TILE.POWER) {
          engine.currentMap[r][c] = TILE.EMPTY;
        }
      }
    }
    engine.currentMap[13][18] = TILE.FOOD;
    engine.step();

    expect(engine.mazesCleared).toBe(1);
    expect(engine.selectedMap).toBe(1);
    expect(engine.overlay.kind).toBe('mazeCleared');
    expect(engine.overlay.visible).toBe(true);
  });

  it('triggers gameOver and persists score to leaderboard when lives reach 0', () => {
    const storage = new MemoryStorage();
    const engine = new GameEngine({ storage, rng: () => 0.9 });
    engine.startNewGame(0, 2, 'IMTIYAZ');
    engine.score = 1250;
    engine.lives = 1;

    // Collide with non-frightened ghost
    engine.ghosts[0].frightened = false;
    engine.ghosts[0].x = engine.pacman.x;
    engine.ghosts[0].y = engine.pacman.y;
    engine.ghosts[0].targetCol = 18;
    engine.ghosts[0].targetRow = 13;

    engine.step();
    expect(engine.gameOver).toBe(true);
    expect(engine.lives).toBe(0);
    expect(engine.gameOverStats?.score).toBe(1260);
    expect(engine.gameOverStats?.isNewBest).toBe(true);
    expect(engine.gameOverStats?.rank).toBe(1);
    expect(engine.currentLeaderboardEntryId).toBeTruthy();
  });

  it('supports buffered corner turning and initializes spawns cleanly on Maps 2 and 3', () => {
    const storage = new MemoryStorage();
    const engine = new GameEngine({ storage, rng: () => 0.9 });

    // Map 2: CSE - 4
    engine.startNewGame(1, 0, 'MAP2');
    expect(engine.cols).toBe(42);
    expect(engine.rows).toBe(13);
    expect(engine.tileSize).toBe(18);
    expect(engine.ghosts).toHaveLength(4);

    // Map 3: ZIGZAG HALLS
    engine.startNewGame(2, 2, 'MAP3');
    expect(engine.cols).toBe(42);
    expect(engine.rows).toBe(13);
    expect(engine.tileSize).toBe(18);

    // Move left from (18, 9) and buffer an upward turn toward open corridor at col 14
    engine.setNextDirection(-1, 0);
    for (let i = 0; i < 40; i++) {
      if (i === 10) engine.setNextDirection(0, -1);
      engine.step();
    }
    expect(engine.pacman.facing).toBe('up');
  });
});
