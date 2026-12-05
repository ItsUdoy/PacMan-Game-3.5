import { MAPS, TILE } from './GameConfig';
import type { TileValue } from '../types/game';

export function copyMap(mapIndex: number): TileValue[][] {
  const src = MAPS[mapIndex] ?? MAPS[0];
  return src.map((row) => [...row]);
}

export function isTileBlocked(map: TileValue[][], col: number, row: number): boolean {
  const rows = map.length;
  const cols = map[0]?.length ?? 0;
  if (row < 0 || row >= rows || col < 0 || col >= cols) {
    return true;
  }
  return map[row][col] === TILE.WALL;
}

export function hasRemainingFood(map: TileValue[][]): boolean {
  for (let r = 0; r < map.length; r++) {
    const row = map[r];
    for (let c = 0; c < row.length; c++) {
      if (row[c] === TILE.FOOD || row[c] === TILE.POWER) {
        return true;
      }
    }
  }
  return false;
}
