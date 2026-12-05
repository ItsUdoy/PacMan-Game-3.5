import { describe, expect, it } from 'vitest';
import {
  computeLeaderboardRank,
  loadHighScore,
  loadLeaderboard,
  saveHighScore,
  saveLeaderboardEntry,
} from '../../utils/leaderboard';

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

describe('Leaderboard Persistence', () => {
  it('saves, sorts by score desc then mazes desc, and keeps top 10', () => {
    const storage = new MemoryStorage();
    for (let i = 1; i <= 12; i++) {
      saveLeaderboardEntry(
        {
          playerName: `PLAYER${i}`,
          score: i * 100,
          selectedMap: i % 3,
          difficultyLabel: i % 2 === 0 ? 'HARD' : 'NORMAL',
          mazesCleared: i,
          extraHeartsEarned: i % 3,
        },
        storage
      );
    }

    const entries = loadLeaderboard(storage);
    expect(entries).toHaveLength(10);
    expect(entries[0].score).toBe(1200);
    expect(entries[0].playerName).toBe('PLAYER12');
    expect(entries[9].score).toBe(300);

    const rank = computeLeaderboardRank(entries, entries[2].id, entries[2].score, entries[2].mazesCleared);
    expect(rank).toBe(3);
  });

  it('persists high score safely and ignores malformed storage payloads', () => {
    const storage = new MemoryStorage();
    storage.setItem('pacman_leaderboard_v1', '{bad-json');
    expect(loadLeaderboard(storage)).toEqual([]);

    saveHighScore(4200, storage);
    expect(loadHighScore(storage)).toBe(4200);
  });
});
