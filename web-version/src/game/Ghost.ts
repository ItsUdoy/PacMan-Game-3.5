import { GHOST_BASE_SPEED, GHOST_DEFS, GHOST_SPAWN, getGhostSpeedMultiplier } from './GameConfig';
import { chooseGhostDirection } from './GhostAI';
import type { DifficultyIndex, GhostColorKey, GhostState, PacState, TileValue } from '../types/game';

export function createGhost(
  id: GhostColorKey,
  fallbackColor: string,
  initialCol: number,
  initialRow: number,
  tileSize: number,
  speedMultiplier: number
): GhostState {
  const ghost: GhostState = {
    id,
    fallbackColor,
    initialCol,
    initialRow,
    col: initialCol,
    row: initialRow,
    targetCol: initialCol,
    targetRow: initialRow,
    dirX: 0,
    dirY: -1,
    x: initialCol * tileSize + tileSize / 2.0,
    y: initialRow * tileSize + tileSize / 2.0,
    speed: GHOST_BASE_SPEED * speedMultiplier,
    frightened: false,
    consumedThisFrame: false,
  };
  return ghost;
}

export function resetGhost(ghost: GhostState, tileSize: number, speedMultiplier: number): void {
  ghost.col = ghost.initialCol;
  ghost.row = ghost.initialRow;
  ghost.x = ghost.col * tileSize + tileSize / 2.0;
  ghost.y = ghost.row * tileSize + tileSize / 2.0;
  ghost.targetCol = ghost.col;
  ghost.targetRow = ghost.row;
  ghost.dirX = 0;
  ghost.dirY = -1;
  ghost.frightened = false;
  ghost.consumedThisFrame = false;
  ghost.speed = GHOST_BASE_SPEED * speedMultiplier;
}

export function createGhostsForMap(
  mapIndex: number,
  tileSize: number,
  difficulty: DifficultyIndex,
  mazesCleared: number
): GhostState[] {
  const spawns = GHOST_SPAWN[mapIndex] ?? GHOST_SPAWN[0];
  const speedMult = getGhostSpeedMultiplier(difficulty, mazesCleared);
  return GHOST_DEFS.map((def, idx) => {
    const spawn = spawns[idx] ?? spawns[0];
    return createGhost(def.id, def.fallbackColor, spawn.col, spawn.row, tileSize, speedMult);
  });
}

export function updateGhost(
  ghost: GhostState,
  map: TileValue[][],
  tileSize: number,
  speedMultiplier: number,
  pacman: Pick<PacState, 'x' | 'y'>,
  rng: () => number = Math.random
): void {
  ghost.speed = GHOST_BASE_SPEED * speedMultiplier;
  const tx = ghost.targetCol * tileSize + tileSize / 2.0;
  const ty = ghost.targetRow * tileSize + tileSize / 2.0;
  const dist = Math.hypot(tx - ghost.x, ty - ghost.y);

  if (dist <= ghost.speed) {
    ghost.x = tx;
    ghost.y = ty;
    ghost.col = ghost.targetCol;
    ghost.row = ghost.targetRow;
    const chosen = chooseGhostDirection(ghost, map, tileSize, pacman, rng);
    if (chosen) {
      ghost.dirX = chosen.dx;
      ghost.dirY = chosen.dy;
      ghost.targetCol = ghost.col + chosen.dx;
      ghost.targetRow = ghost.row + chosen.dy;
    }
  } else {
    ghost.x += ghost.dirX * ghost.speed;
    ghost.y += ghost.dirY * ghost.speed;
  }
}
