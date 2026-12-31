import type { LeaderboardEntry, TrackId } from "./types";

const STORAGE_KEY = "horizon_drift_leaderboard_v1";

export function loadLeaderboard(trackId: TrackId): LeaderboardEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const all = JSON.parse(raw) as LeaderboardEntry[];
    return all
      .filter((entry) => entry.trackId === trackId)
      .sort((a, b) => a.totalTimeMs - b.totalTimeMs)
      .slice(0, 8);
  } catch {
    return [];
  }
}

export function recordLeaderboardRun(
  entry: Omit<LeaderboardEntry, "id" | "recordedAt">
): LeaderboardEntry[] {
  let all: LeaderboardEntry[] = [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) all = JSON.parse(raw) as LeaderboardEntry[];
  } catch {
    all = [];
  }
  const next: LeaderboardEntry = {
    ...entry,
    id: `run_${Date.now()}`,
    recordedAt: new Date().toISOString(),
  };
  all.push(next);
  all.sort((a, b) => a.totalTimeMs - b.totalTimeMs);
  const trimmed = all.slice(0, 50);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore quota error
  }
  return trimmed
    .filter((item) => item.trackId === entry.trackId)
    .slice(0, 8);
}
