import { isTileBlocked } from './Maze';
import type { Direction, GhostState, PacState, TileValue } from '../types/game';

const CARDINAL_DIRS: readonly Direction[] = [
  { dx: 0, dy: -1 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 1, dy: 0 },
];

/**
 * Exact Java Ghost.chooseDirection() AI:
 * - Collects open cardinal neighbors (not wall and in bounds)
 * - Prefers non-reversing directions; falls back to full open set at dead ends
 * - 50% probability: picks direction whose next tile center minimizes Euclidean distance to Pac-Man
 * - 50% probability: picks uniformly at random among valid options
 */
export function chooseGhostDirection(
  ghost: GhostState,
  map: TileValue[][],
  tileSize: number,
  pacman: Pick<PacState, 'x' | 'y'>,
  rng: () => number = Math.random
): Direction | null {
  const open: Direction[] = [];
  for (const d of CARDINAL_DIRS) {
    const c = ghost.col + d.dx;
    const r = ghost.row + d.dy;
    if (!isTileBlocked(map, c, r)) {
      open.push(d);
    }
  }

  let options = open.filter((d) => !(d.dx === -ghost.dirX && d.dy === -ghost.dirY));
  if (options.length === 0) {
    options = open;
  }
  if (options.length === 0) {
    return null;
  }

  if (rng() < 0.5) {
    let chosen = options[0];
    let minDist = Number.MAX_VALUE;
    for (const d of options) {
      const nextX = (ghost.col + d.dx) * tileSize + tileSize / 2.0;
      const nextY = (ghost.row + d.dy) * tileSize + tileSize / 2.0;
      const dist = Math.hypot(pacman.x - nextX, pacman.y - nextY);
      if (dist < minDist) {
        minDist = dist;
        chosen = d;
      }
    }
    return chosen;
  }

  const idx = Math.floor(rng() * options.length);
  return options[idx];
}
