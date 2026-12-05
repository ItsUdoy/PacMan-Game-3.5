import {
  FRIGHTEN_TICKS,
  GHOST_REWARD_TARGET,
  MAPS,
  MAP_NAMES,
  MAP_SPRITE,
  MAP_TILE,
  STARTING_LIVES,
  TILE,
  getDifficultyLabel,
  getGhostSpeedMultiplier,
} from './GameConfig';
import { isGhostColliding } from './Collision';
import { createGhostsForMap, resetGhost, updateGhost } from './Ghost';
import { copyMap, hasRemainingFood } from './Maze';
import { createPacman, resetPacman, updatePacmanMovement } from './Player';
import { SCORE_VALUES, computeGhostReward } from './Scoring';
import {
  computeLeaderboardRank,
  loadHighScore,
  loadLeaderboard,
  saveHighScore,
  saveLeaderboardEntry,
} from '../utils/leaderboard';
import type {
  DifficultyIndex,
  GameOverStats,
  GhostState,
  HudSnapshot,
  OverlayState,
  PacState,
  TileValue,
} from '../types/game';

export interface EngineAudioHooks {
  onWaka?: () => void;
  onPowerPellet?: () => void;
  onEatGhost?: () => void;
  onDeath?: () => void;
  onMazeCleared?: () => void;
}

export class GameEngine {
  selectedMap = 0;
  selectedDifficulty: DifficultyIndex = 1;
  tileSize: number = MAP_TILE[0];
  spriteSize: number = MAP_SPRITE[0];
  cols: number = MAPS[0][0].length;
  rows: number = MAPS[0].length;

  score = 0;
  highScore = 0;
  runStartHighScore = 0;
  lives = STARTING_LIVES;
  mazesCleared = 0;
  ghostEatenCounter = 0;
  extraHeartsAwarded = 0;

  playerName = '';
  currentLeaderboardEntryId: string | null = null;
  scoreRecordedForGame = false;

  gameStarted = false;
  gamePaused = false;
  gameOver = false;
  frightenTimer = 0;
  mazeClearTimer = 0;

  currentMap: TileValue[][];
  pacman: PacState;
  ghosts: GhostState[];

  overlay: OverlayState = {
    visible: false,
    kind: 'none',
    title: 'READY!',
    subtitle: 'PRESS ANY KEY TO START',
  };

  gameOverStats: GameOverStats | null = null;

  private readonly audio: EngineAudioHooks;
  private readonly rng: () => number;
  private readonly storage?: Storage;

  constructor(options?: {
    audio?: EngineAudioHooks;
    rng?: () => number;
    storage?: Storage;
  }) {
    this.audio = options?.audio ?? {};
    this.rng = options?.rng ?? Math.random;
    this.storage = options?.storage;
    this.highScore = typeof window !== 'undefined' ? loadHighScore(this.storage) : 0;
    this.currentMap = copyMap(this.selectedMap);
    this.pacman = createPacman(this.selectedMap, this.tileSize);
    this.ghosts = createGhostsForMap(this.selectedMap, this.tileSize, this.selectedDifficulty, this.mazesCleared);
  }

  get mapW(): number {
    return this.cols * this.tileSize;
  }

  get mapH(): number {
    return this.rows * this.tileSize;
  }

  applyMap(idx: number): void {
    const safeIdx = ((idx % MAPS.length) + MAPS.length) % MAPS.length;
    this.selectedMap = safeIdx;
    this.tileSize = MAP_TILE[safeIdx];
    this.spriteSize = MAP_SPRITE[safeIdx];
    this.rows = MAPS[safeIdx].length;
    this.cols = MAPS[safeIdx][0].length;
  }

  startNewGame(mapIndex?: number, difficulty?: DifficultyIndex, name?: string): void {
    if (mapIndex !== undefined) {
      this.selectedMap = mapIndex;
    }
    if (difficulty !== undefined) {
      this.selectedDifficulty = difficulty;
    }
    if (name !== undefined) {
      this.playerName = name.trim();
    }

    this.applyMap(this.selectedMap);
    this.currentMap = copyMap(this.selectedMap);
    this.score = 0;
    this.runStartHighScore = this.highScore;
    this.mazesCleared = 0;
    this.ghostEatenCounter = 0;
    this.extraHeartsAwarded = 0;
    this.currentLeaderboardEntryId = null;
    this.scoreRecordedForGame = false;
    this.lives = STARTING_LIVES;
    this.gameOver = false;
    this.gamePaused = false;
    this.gameStarted = true;
    this.frightenTimer = 0;
    this.mazeClearTimer = 0;
    this.gameOverStats = null;

    this.pacman = createPacman(this.selectedMap, this.tileSize);
    this.ghosts = createGhostsForMap(this.selectedMap, this.tileSize, this.selectedDifficulty, this.mazesCleared);
    this.hideOverlay();
  }

  stopToMenu(): void {
    this.gameStarted = false;
    this.gamePaused = false;
    this.gameOver = false;
    this.mazeClearTimer = 0;
    this.frightenTimer = 0;
    this.gameOverStats = null;
    this.hideOverlay();
  }

  setNextDirection(dx: number, dy: number): void {
    if (this.overlay.kind === 'mazeCleared' && this.overlay.visible) {
      this.dismissMazeClearedOverlay();
    }
    this.pacman.nextDirX = dx;
    this.pacman.nextDirY = dy;
  }

  showOverlay(kind: OverlayState['kind'], title: string, subtitle: string): void {
    this.overlay = {
      visible: true,
      kind,
      title,
      subtitle,
    };
  }

  hideOverlay(): void {
    this.overlay = {
      visible: false,
      kind: 'none',
      title: this.overlay.title,
      subtitle: this.overlay.subtitle,
    };
  }

  togglePause(resumeText: string): void {
    if (!this.gameStarted || this.gameOver) return;
    if (this.overlay.kind === 'mazeCleared' && this.overlay.visible) {
      this.dismissMazeClearedOverlay();
    }
    this.gamePaused = !this.gamePaused;
    if (this.gamePaused) {
      this.showOverlay('paused', 'PAUSED', resumeText);
    } else {
      this.hideOverlay();
    }
  }

  dismissMazeClearedOverlay(): void {
    if (this.overlay.kind === 'mazeCleared') {
      this.mazeClearTimer = 0;
      this.hideOverlay();
    }
  }

  private advanceMaze(): void {
    this.mazesCleared++;
    this.frightenTimer = 0;
    for (const g of this.ghosts) {
      g.frightened = false;
    }

    const nextMapIndex = (this.selectedMap + 1) % MAPS.length;
    this.applyMap(nextMapIndex);
    this.currentMap = copyMap(this.selectedMap);
    resetPacman(this.pacman, this.selectedMap, this.tileSize);
    this.ghosts = createGhostsForMap(this.selectedMap, this.tileSize, this.selectedDifficulty, this.mazesCleared);

    this.mazeClearTimer = 90;
    this.showOverlay(
      'mazeCleared',
      'MAZE CLEARED!',
      `NEXT: MAP-${this.selectedMap + 1} ${MAP_NAMES[this.selectedMap]}\nSPEED UP!`
    );
    this.audio.onMazeCleared?.();
  }

  private awardGhostReward(): void {
    const result = computeGhostReward(this.ghostEatenCounter, this.lives);
    this.score += result.scoreDelta;
    this.ghostEatenCounter = result.nextGhostEatenCounter;
    this.lives = result.nextLives;
    if (result.extraHeartAwarded) {
      this.extraHeartsAwarded++;
    }
  }

  private recordFinishedGame(): void {
    if (this.scoreRecordedForGame) return;
    this.scoreRecordedForGame = true;

    const isNewBest = this.score > this.runStartHighScore && this.score > 0;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      if (typeof window !== 'undefined' || this.storage) {
        saveHighScore(this.highScore, this.storage);
      }
    }

    const diffLabel = getDifficultyLabel(this.selectedDifficulty);
    let rank = 1;
    if (typeof window !== 'undefined' || this.storage) {
      try {
        const saved = saveLeaderboardEntry(
          {
            playerName: this.playerName,
            score: this.score,
            selectedMap: this.selectedMap,
            difficultyLabel: diffLabel,
            mazesCleared: this.mazesCleared,
            extraHeartsEarned: this.extraHeartsAwarded,
          },
          this.storage
        );
        this.currentLeaderboardEntryId = saved.entryId;
        rank = computeLeaderboardRank(saved.entries, saved.entryId, this.score, this.mazesCleared);
      } catch {
        const existing = loadLeaderboard(this.storage);
        rank = computeLeaderboardRank(existing, null, this.score, this.mazesCleared);
      }
    }

    const dispName = this.playerName.trim() || 'PACMAN';
    const heartsRemaining = this.lives > 0 ? this.lives : this.extraHeartsAwarded;
    const bestScore = Math.max(this.score, this.highScore);

    this.gameOverStats = {
      playerName: dispName,
      score: this.score,
      mapName: MAP_NAMES[this.selectedMap],
      difficulty: diffLabel,
      mazesCleared: this.mazesCleared,
      heartsRemaining,
      bestScore,
      isNewBest,
      rank,
    };

    const subtitle = [
      `PLAYER: ${dispName}`,
      `SCORE: ${String(this.score).padStart(6, '0')}`,
      `MAP: ${MAP_NAMES[this.selectedMap]} (${diffLabel})`,
      `MAZES: ${this.mazesCleared}`,
      `HEARTS: ${heartsRemaining}`,
      `BEST: ${isNewBest ? 'YES' : 'NO'}`,
      `RANK: ${rank} of 10`,
      'PRESS ENTER OR CLICK TO CONTINUE',
    ].join('\n');

    this.showOverlay('gameOver', 'GAME OVER', subtitle);
  }

  /**
   * Executes one exact fixed-timestep tick (matching Swing Timer 60Hz tick).
   */
  step(): void {
    if (this.gameOver || this.gamePaused || !this.gameStarted) {
      return;
    }

    if (this.mazeClearTimer > 0) {
      this.mazeClearTimer--;
      if (this.mazeClearTimer === 0 && this.overlay.kind === 'mazeCleared') {
        this.hideOverlay();
      }
      return;
    }

    if (this.frightenTimer > 0) {
      this.frightenTimer--;
      if (this.frightenTimer === 0) {
        for (const g of this.ghosts) {
          g.frightened = false;
        }
      }
    }

    updatePacmanMovement(this.pacman, this.currentMap, this.tileSize);

    // Eat food & power pellets
    const gx = Math.floor(this.pacman.x / this.tileSize);
    const gy = Math.floor(this.pacman.y / this.tileSize);
    if (gy >= 0 && gy < this.rows && gx >= 0 && gx < this.cols) {
      if (this.currentMap[gy][gx] === TILE.FOOD) {
        this.currentMap[gy][gx] = TILE.EMPTY;
        this.score += SCORE_VALUES.FOOD;
        this.audio.onWaka?.();
      } else if (this.currentMap[gy][gx] === TILE.POWER) {
        this.currentMap[gy][gx] = TILE.EMPTY;
        this.score += SCORE_VALUES.POWER_PELLET;
        this.frightenTimer = FRIGHTEN_TICKS;
        for (const g of this.ghosts) {
          g.frightened = true;
        }
        this.audio.onPowerPellet?.();
      }
    }

    // Update high score continuously (matching Java lines 790-793)
    if (this.score > this.highScore) {
      this.highScore = this.score;
      if (typeof window !== 'undefined' || this.storage) {
        saveHighScore(this.highScore, this.storage);
      }
    }

    // Ghosts & collisions
    const speedMult = getGhostSpeedMultiplier(this.selectedDifficulty, this.mazesCleared);
    for (const ghost of this.ghosts) {
      if (this.gameOver) break;
      updateGhost(ghost, this.currentMap, this.tileSize, speedMult, this.pacman, this.rng);
      if (ghost.consumedThisFrame) {
        continue;
      }
      if (isGhostColliding(this.pacman, ghost, this.tileSize)) {
        if (ghost.frightened) {
          ghost.consumedThisFrame = true;
          this.audio.onEatGhost?.();
          this.awardGhostReward();
          resetGhost(ghost, this.tileSize, speedMult);
        } else {
          this.audio.onDeath?.();
          this.lives--;
          if (this.lives <= 0) {
            this.gameOver = true;
            this.recordFinishedGame();
          } else {
            resetPacman(this.pacman, this.selectedMap, this.tileSize);
            for (const g of this.ghosts) {
              resetGhost(g, this.tileSize, speedMult);
            }
          }
        }
      }
    }

    if (!this.gameOver && !hasRemainingFood(this.currentMap)) {
      this.advanceMaze();
    }
  }

  getHudSnapshot(): HudSnapshot {
    return {
      score: this.score,
      highScore: this.highScore,
      lives: this.lives,
      ghostEatenCounter: this.ghostEatenCounter,
      ghostRewardTarget: GHOST_REWARD_TARGET,
      difficultyLabel: getDifficultyLabel(this.selectedDifficulty),
      selectedMap: this.selectedMap,
      mapName: MAP_NAMES[this.selectedMap],
      mazesCleared: this.mazesCleared,
      playerName: this.playerName,
      gameStarted: this.gameStarted,
      gamePaused: this.gamePaused,
      gameOver: this.gameOver,
      frightenTimer: this.frightenTimer,
      overlay: { ...this.overlay },
      gameOverStats: this.gameOverStats ? { ...this.gameOverStats } : null,
    };
  }
}
