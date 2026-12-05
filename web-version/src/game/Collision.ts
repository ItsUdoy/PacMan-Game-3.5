import { isTileBlocked } from './Maze';
import type { GhostState, PacState, TileValue } from '../types/game';

export function isWallCollision(
  map: TileValue[][],
  tileSize: number,
  pacRadius: number,
  x: number,
  y: number
): boolean {
  const radius = pacRadius - 2;
  const pts: Array<[number, number]> = [
    [x - radius, y - radius],
    [x + radius, y - radius],
    [x - radius, y + radius],
    [x + radius, y + radius],
  ];
  for (const [px, py] of pts) {
    const gx = Math.floor(px / tileSize);
    const gy = Math.floor(py / tileSize);
    if (isTileBlocked(map, gx, gy)) {
      return true;
    }
  }
  return false;
}

export function isGhostColliding(pacman: Pick<PacState, 'x' | 'y'>, ghost: Pick<GhostState, 'x' | 'y'>, tileSize: number): boolean {
  const dist = Math.hypot(pacman.x - ghost.x, pacman.y - ghost.y);
  return dist < tileSize - 4;
}
