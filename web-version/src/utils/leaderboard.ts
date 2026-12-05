import { MAPS } from '../game/GameConfig';
import type { LeaderboardEntry } from '../types/game';

export const LEADERBOARD_KEY = 'pacman_leaderboard_v1';
export const HIGH_SCORE_KEY = 'pacman_high_score';
export const MAX_LEADERBOARD_ENTRIES = 10;

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function formatScoreDate(timestamp: number = Date.now()): string {
  const d = new Date(timestamp);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${mm}/${dd}/${yy}`;
}

export function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.mazesCleared !== a.mazesCleared) return b.mazesCleared - a.mazesCleared;
    return a.recordedAt - b.recordedAt;
  });
}

function isValidEntry(raw: unknown): raw is LeaderboardEntry {
  if (!raw || typeof raw !== 'object') return false;
  const e = raw as Record<string, unknown>;
  if (typeof e.id !== 'string' || !e.id) return false;
  if (typeof e.playerName !== 'string') return false;
  const name = e.playerName.trim();
  if (name.length === 0 || name.length > 12) return false;
  if (typeof e.score !== 'number' || !Number.isFinite(e.score) || e.score < 0) return false;
  if (typeof e.map !== 'string' || !e.map.startsWith('MAP-')) return false;
  const mapNum = Number(e.map.slice(4));
  if (!Number.isInteger(mapNum) || mapNum < 1 || mapNum > MAPS.length) return false;
  if (typeof e.difficulty !== 'string') return false;
  if (typeof e.mazesCleared !== 'number' || !Number.isFinite(e.mazesCleared) || e.mazesCleared < 0) return false;
  if (typeof e.extraHeartsEarned !== 'number' || !Number.isFinite(e.extraHeartsEarned) || e.extraHeartsEarned < 0) {
    return false;
  }
  if (typeof e.date !== 'string' || !/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(e.date)) return false;
  if (typeof e.recordedAt !== 'number' || !Number.isFinite(e.recordedAt) || e.recordedAt < 0) return false;
  return true;
}

export function loadLeaderboard(storage: Storage = window.localStorage): LeaderboardEntry[] {
  try {
    const raw = storage.getItem(LEADERBOARD_KEY);
    if (!raw || !raw.trim()) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(isValidEntry);
    return sortLeaderboard(valid).slice(0, MAX_LEADERBOARD_ENTRIES);
  } catch {
    return [];
  }
}

export interface SaveLeaderboardParams {
  playerName: string;
  score: number;
  selectedMap: number;
  difficultyLabel: string;
  mazesCleared: number;
  extraHeartsEarned: number;
}

export function saveLeaderboardEntry(
  params: SaveLeaderboardParams,
  storage: Storage = window.localStorage
): { entries: LeaderboardEntry[]; entryId: string } {
  const trimmed = params.playerName.trim();
  const name = trimmed.length > 0 ? trimmed : 'PACMAN';
  if (name.length > 12) {
    throw new Error('A valid player name is required to save a score.');
  }
  if (params.score < 0) {
    throw new Error('A negative score cannot be saved.');
  }
  if (params.selectedMap < 0 || params.selectedMap >= MAPS.length) {
    throw new Error('The selected map is invalid.');
  }

  const now = Date.now();
  const entry: LeaderboardEntry = {
    id: generateId(),
    playerName: name,
    score: params.score,
    map: `MAP-${params.selectedMap + 1}`,
    difficulty: params.difficultyLabel,
    mazesCleared: params.mazesCleared,
    extraHeartsEarned: params.extraHeartsEarned,
    date: formatScoreDate(now),
    recordedAt: now,
  };

  const entries = sortLeaderboard([...loadLeaderboard(storage), entry]).slice(0, MAX_LEADERBOARD_ENTRIES);
  storage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
  return { entries, entryId: entry.id };
}

export function computeLeaderboardRank(
  entries: LeaderboardEntry[],
  entryId: string | null,
  score: number,
  mazesCleared: number
): number {
  if (entryId) {
    const idx = entries.findIndex((e) => e.id === entryId);
    if (idx !== -1) return idx + 1;
  }
  let rank = 1;
  for (const entry of entries) {
    if (entry.score > score || (entry.score === score && entry.mazesCleared > mazesCleared)) {
      rank++;
    }
  }
  return rank;
}

export function loadHighScore(storage: Storage = window.localStorage): number {
  try {
    const raw = storage.getItem(HIGH_SCORE_KEY);
    if (!raw) return 0;
    const val = Number(raw);
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score: number, storage: Storage = window.localStorage): void {
  try {
    storage.setItem(HIGH_SCORE_KEY, String(Math.max(0, Math.floor(score))));
  } catch {
    // Ignore storage errors (e.g. private browsing quota)
  }
}
