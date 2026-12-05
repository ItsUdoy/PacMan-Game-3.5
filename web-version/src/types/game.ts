export type ScreenId = 'menu' | 'maps' | 'game' | 'poweredOff';

export type ModalId = 'none' | 'playerName' | 'leaderboard' | 'howToPlay' | 'aboutUs' | 'exit';

export type DifficultyIndex = 0 | 1 | 2;
export type DifficultyLabel = 'EASY' | 'NORMAL' | 'HARD';

export type Facing = 'up' | 'down' | 'left' | 'right';

export type TileValue = 0 | 1 | 2 | 3 | 4;

export interface GridCoord {
  col: number;
  row: number;
}

export interface Direction {
  dx: number;
  dy: number;
}

export type GhostColorKey = 'red' | 'pink' | 'blue' | 'orange';

export interface GhostState {
  id: GhostColorKey;
  fallbackColor: string;
  initialCol: number;
  initialRow: number;
  col: number;
  row: number;
  targetCol: number;
  targetRow: number;
  dirX: number;
  dirY: number;
  x: number;
  y: number;
  speed: number;
  frightened: boolean;
  consumedThisFrame: boolean;
}

export interface PacState {
  x: number;
  y: number;
  radius: number;
  speed: number;
  dirX: number;
  dirY: number;
  nextDirX: number;
  nextDirY: number;
  facing: Facing;
}

export type OverlayKind = 'none' | 'paused' | 'mazeCleared' | 'gameOver';

export interface OverlayState {
  visible: boolean;
  kind: OverlayKind;
  title: string;
  subtitle: string;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  map: string;
  difficulty: DifficultyLabel | string;
  mazesCleared: number;
  extraHeartsEarned: number;
  date: string;
  recordedAt: number;
}

export interface GameOverStats {
  playerName: string;
  score: number;
  mapName: string;
  difficulty: DifficultyLabel;
  mazesCleared: number;
  heartsRemaining: number;
  bestScore: number;
  isNewBest: boolean;
  rank: number;
}

export interface HudSnapshot {
  score: number;
  highScore: number;
  lives: number;
  ghostEatenCounter: number;
  ghostRewardTarget: number;
  difficultyLabel: DifficultyLabel;
  selectedMap: number;
  mapName: string;
  mazesCleared: number;
  playerName: string;
  gameStarted: boolean;
  gamePaused: boolean;
  gameOver: boolean;
  frightenTimer: number;
  overlay: OverlayState;
  gameOverStats: GameOverStats | null;
}
