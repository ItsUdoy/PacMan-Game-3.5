import { PAC_SPAWN, PAC_SPEED } from './GameConfig';
import { isTileBlocked } from './Maze';
import type { PacState, TileValue } from '../types/game';

export function createPacman(mapIndex: number, tileSize: number): PacState {
  const spawn = PAC_SPAWN[mapIndex] ?? PAC_SPAWN[0];
  return {
    x: spawn.col * tileSize + tileSize / 2.0,
    y: spawn.row * tileSize + tileSize / 2.0,
    radius: tileSize / 2.0 - 2,
    speed: PAC_SPEED,
    dirX: 0,
    dirY: 0,
    nextDirX: 0,
    nextDirY: 0,
    facing: 'right',
  };
}

export function resetPacman(pacman: PacState, mapIndex: number, tileSize: number): void {
  const spawn = PAC_SPAWN[mapIndex] ?? PAC_SPAWN[0];
  pacman.x = spawn.col * tileSize + tileSize / 2.0;
  pacman.y = spawn.row * tileSize + tileSize / 2.0;
  pacman.radius = tileSize / 2.0 - 2;
  pacman.dirX = 0;
  pacman.dirY = 0;
  pacman.nextDirX = 0;
  pacman.nextDirY = 0;
  pacman.facing = 'right';
}

export function updatePacFacing(pacman: PacState): void {
  if (pacman.dirX === 1) pacman.facing = 'right';
  else if (pacman.dirX === -1) pacman.facing = 'left';
  else if (pacman.dirY === 1) pacman.facing = 'down';
  else if (pacman.dirY === -1) pacman.facing = 'up';
}

/**
 * Exact Java grid-aligned cornering & turn-queueing movement logic
 */
export function updatePacmanMovement(pacman: PacState, map: TileValue[][], tileSize: number): void {
  const rows = map.length;
  const cols = map[0]?.length ?? 0;

  let pacCol = Math.round((pacman.x - tileSize / 2.0) / tileSize);
  let pacRow = Math.round((pacman.y - tileSize / 2.0) / tileSize);
  pacCol = Math.max(0, Math.min(cols - 1, pacCol));
  pacRow = Math.max(0, Math.min(rows - 1, pacRow));

  const centerX = pacCol * tileSize + tileSize / 2.0;
  const centerY = pacRow * tileSize + tileSize / 2.0;
  const turnTolerance = Math.min(8.0, tileSize / 2.0);

  // 1. Process queued direction change
  if (pacman.nextDirX !== 0 || pacman.nextDirY !== 0) {
    if (pacman.nextDirX === pacman.dirX && pacman.nextDirY === pacman.dirY) {
      pacman.nextDirX = 0;
      pacman.nextDirY = 0;
    } else if (
      pacman.nextDirX === -pacman.dirX &&
      pacman.nextDirY === -pacman.dirY &&
      (pacman.dirX !== 0 || pacman.dirY !== 0)
    ) {
      pacman.dirX = pacman.nextDirX;
      pacman.dirY = pacman.nextDirY;
      pacman.nextDirX = 0;
      pacman.nextDirY = 0;
      updatePacFacing(pacman);
    } else if (pacman.dirX === 0 && pacman.dirY === 0) {
      if (!isTileBlocked(map, pacCol + pacman.nextDirX, pacRow + pacman.nextDirY)) {
        pacman.x = centerX;
        pacman.y = centerY;
        pacman.dirX = pacman.nextDirX;
        pacman.dirY = pacman.nextDirY;
        pacman.nextDirX = 0;
        pacman.nextDirY = 0;
        updatePacFacing(pacman);
      }
    } else if (pacman.nextDirX !== 0 && pacman.dirY !== 0) {
      if (!isTileBlocked(map, pacCol + pacman.nextDirX, pacRow) && Math.abs(pacman.y - centerY) <= turnTolerance) {
        pacman.y = centerY;
        pacman.dirX = pacman.nextDirX;
        pacman.dirY = 0;
        pacman.nextDirX = 0;
        pacman.nextDirY = 0;
        updatePacFacing(pacman);
      }
    } else if (pacman.nextDirY !== 0 && pacman.dirX !== 0) {
      if (!isTileBlocked(map, pacCol, pacRow + pacman.nextDirY) && Math.abs(pacman.x - centerX) <= turnTolerance) {
        pacman.x = centerX;
        pacman.dirX = 0;
        pacman.dirY = pacman.nextDirY;
        pacman.nextDirX = 0;
        pacman.nextDirY = 0;
        updatePacFacing(pacman);
      }
    }
  }

  // 2. Move Pac-Man in current direction
  if (pacman.dirX !== 0) {
    pacman.y = centerY;
    const nx = pacman.x + pacman.dirX * pacman.speed;
    if (pacman.dirX === 1) {
      if (isTileBlocked(map, pacCol + 1, pacRow) && nx >= centerX) {
        pacman.x = centerX;
        pacman.dirX = 0;
        if (pacman.nextDirY !== 0 && !isTileBlocked(map, pacCol, pacRow + pacman.nextDirY)) {
          pacman.dirY = pacman.nextDirY;
          pacman.nextDirY = 0;
          updatePacFacing(pacman);
          pacman.y += pacman.dirY * pacman.speed;
        }
      } else {
        pacman.x = nx;
      }
    } else if (pacman.dirX === -1) {
      if (isTileBlocked(map, pacCol - 1, pacRow) && nx <= centerX) {
        pacman.x = centerX;
        pacman.dirX = 0;
        if (pacman.nextDirY !== 0 && !isTileBlocked(map, pacCol, pacRow + pacman.nextDirY)) {
          pacman.dirY = pacman.nextDirY;
          pacman.nextDirY = 0;
          updatePacFacing(pacman);
          pacman.y += pacman.dirY * pacman.speed;
        }
      } else {
        pacman.x = nx;
      }
    }
  } else if (pacman.dirY !== 0) {
    pacman.x = centerX;
    const ny = pacman.y + pacman.dirY * pacman.speed;
    if (pacman.dirY === 1) {
      if (isTileBlocked(map, pacCol, pacRow + 1) && ny >= centerY) {
        pacman.y = centerY;
        pacman.dirY = 0;
        if (pacman.nextDirX !== 0 && !isTileBlocked(map, pacCol + pacman.nextDirX, pacRow)) {
          pacman.dirX = pacman.nextDirX;
          pacman.nextDirX = 0;
          updatePacFacing(pacman);
          pacman.x += pacman.dirX * pacman.speed;
        }
      } else {
        pacman.y = ny;
      }
    } else if (pacman.dirY === -1) {
      if (isTileBlocked(map, pacCol, pacRow - 1) && ny <= centerY) {
        pacman.y = centerY;
        pacman.dirY = 0;
        if (pacman.nextDirX !== 0 && !isTileBlocked(map, pacCol + pacman.nextDirX, pacRow)) {
          pacman.dirX = pacman.nextDirX;
          pacman.nextDirX = 0;
          updatePacFacing(pacman);
          pacman.x += pacman.dirX * pacman.speed;
        }
      } else {
        pacman.y = ny;
      }
    }
  }
}
