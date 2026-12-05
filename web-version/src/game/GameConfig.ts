import type { DifficultyIndex, DifficultyLabel, GhostColorKey, GridCoord, TileValue } from '../types/game';

/**
 * Exact color palette from PacManGame.java
 */
export const COLORS = {
  BG: '#050508',
  SLATE950: '#020617',
  SLATE900: '#0F172A',
  SLATE800: '#1E293B',
  SLATE600: '#475569',
  SLATE500: '#64748B',
  SLATE400: '#94A3B8',
  SLATE300: '#CBD5E1',
  SLATE200: '#E2E8F0',
  GRAY300: '#D1D5DB',
  GRAY400: '#9CA3AF',
  PURPLE950: '#3B0764',
  PURPLE900: '#581C87',
  PURPLE600: '#9333EA',
  PURPLE500: '#A855F7',
  PURPLE400: '#C084FC',
  PURPLE200: '#E9D5FF',
  YELLOW500: '#EAB308',
  YELLOW400: '#FACC15',
  YELLOW300: '#FDE047',
  CYAN500: '#06B6D4',
  CYAN400: '#22D3EE',
  CYAN300: '#67E8F9',
  CYAN200: '#A5F3FC',
  CYAN950: '#083344',
  PINK: '#FF0080',
  PINK500: '#EC4899',
  PINK400: '#F472B6',
  PINK200: '#FBCFE8',
  PINK950: '#500724',
  GREEN400: '#4ADE80',
  GREEN950: '#052E16',
  RED500: '#EF4444',
  RED200: '#FECACA',
  RED950: '#450A0A',
  BLUE600: '#2563EB',
  MENU_BOX_BG: '#0C1426',
  MENU_BTN_BG: '#280C4B',
  WALL_OUTER: '#1919A6',
  WALL_INNER: '#0000FF',
  DOT_FALLBACK: '#FFB8AE',
} as const;

export const TILE = {
  FOOD: 0 as TileValue,
  WALL: 1 as TileValue,
  POWER: 2 as TileValue,
  EMPTY: 3 as TileValue,
  GHOST_HOUSE: 4 as TileValue,
} as const;

/**
 * MAP 1: NEON ARCADE (38 x 15)
 */
export const MAP_1: TileValue[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1],
  [1, 0, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1],
  [1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
  [1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 4, 4, 4, 4, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1],
  [1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1],
  [1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

/**
 * MAP 2: CSE - 4 (GOOGLE_PACMAN_MAP, 42 x 13)
 */
export const GOOGLE_PACMAN_MAP: TileValue[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1],
  [1, 0, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 0, 1],
  [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1],
  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1],
  [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1],
  [1, 0, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 0, 1],
  [1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

export function parseMap(rows: string[]): TileValue[][] {
  return rows.map((row) =>
    Array.from(row).map((ch) => {
      if (ch === '#') return 1;
      if (ch === '.') return 0;
      if (ch === 'o') return 2;
      return 3;
    })
  );
}

/**
 * MAP 3: ZIGZAG HALLS (42 x 13)
 */
export const MAP_3: TileValue[][] = parseMap([
  '##########################################',
  '#o......................................o#',
  '#.######.###########..###########.######.#',
  '#........................................#',
  '#.#.##########.############.##########.#.#',
  '#........................................#',
  '#.######.###########..###########.######.#',
  '#........................................#',
  '#.#.##########.############.##########.#.#',
  '#........................................#',
  '#.######.###########..###########.######.#',
  '#o......................................o#',
  '##########################################',
]);

export interface MapConfig {
  index: number;
  name: string;
  layout: TileValue[][];
  tileSize: number;
  spriteSize: number;
  pacSpawn: GridCoord;
  ghostSpawns: GridCoord[];
}

export const MAP_NAMES = ['NEON ARCADE', 'CSE - 4', 'ZIGZAG HALLS'] as const;
export const DIFFICULTY_LABELS: readonly DifficultyLabel[] = ['EASY', 'NORMAL', 'HARD'] as const;

export const MAPS: TileValue[][][] = [MAP_1, GOOGLE_PACMAN_MAP, MAP_3];
export const MAP_TILE = [20, 18, 18] as const;
export const MAP_SPRITE = [16, 15, 15] as const;

export const PAC_SPAWN: GridCoord[] = [
  { col: 18, row: 13 },
  { col: 18, row: 9 },
  { col: 18, row: 9 },
];

export const GHOST_SPAWN: GridCoord[][] = [
  [
    { col: 15, row: 7 },
    { col: 16, row: 7 },
    { col: 17, row: 7 },
    { col: 18, row: 7 },
  ],
  [
    { col: 16, row: 5 },
    { col: 17, row: 5 },
    { col: 18, row: 5 },
    { col: 19, row: 5 },
  ],
  [
    { col: 16, row: 5 },
    { col: 17, row: 5 },
    { col: 18, row: 5 },
    { col: 19, row: 5 },
  ],
];

export const GHOST_DEFS: ReadonlyArray<{ id: GhostColorKey; fallbackColor: string }> = [
  { id: 'red', fallbackColor: '#FF0000' },
  { id: 'pink', fallbackColor: '#FFB8FF' },
  { id: 'blue', fallbackColor: '#00FFFF' },
  { id: 'orange', fallbackColor: '#FFB852' },
];

export const STARTING_LIVES = 3;
export const MAX_LIVES = 5;
export const GHOST_REWARD_TARGET = 3;

export const PAC_SPEED = 2;
export const GHOST_BASE_SPEED = 1.6;
export const FRIGHTEN_TICKS = 300;
export const FRIGHTEN_FLASH_THRESHOLD = 100;
export const STEP_MS = 1000 / 60;

export const CANVAS_W = 760;
export const CANVAS_H = 300;
export const CANVAS_PAD = 12;

export function getDifficultyLabel(difficulty: DifficultyIndex | number): DifficultyLabel {
  if (difficulty < 0 || difficulty >= DIFFICULTY_LABELS.length) {
    return 'NORMAL';
  }
  return DIFFICULTY_LABELS[difficulty];
}

export function getGhostSpeedMultiplier(difficulty: DifficultyIndex | number, mazesCleared: number): number {
  const label = getDifficultyLabel(difficulty);
  const base = label === 'EASY' ? 1.0 : label === 'HARD' ? 1.18 : 1.08;
  return Math.min(base + mazesCleared * 0.06, 1.85);
}
