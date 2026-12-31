import type { GhostSample, LeaderboardEntry, TrackId } from "./types";

const BASE_URL = (import.meta.env?.VITE_API_BASE as string | undefined) ?? "";

export async function fetchRemoteLeaderboard(
  trackId: TrackId
): Promise<LeaderboardEntry[] | null> {
  if (!BASE_URL) return null;
  try {
    const resp = await fetch(`${BASE_URL}/api/leaderboard/${trackId}`);
    if (!resp.ok) return null;
    const rows = (await resp.json()) as {
      id: string;
      track_id: TrackId;
      pilot_name: string;
      total_time_ms: number;
      best_lap_ms: number;
      cells_collected: number;
      recorded_at: string;
    }[];
    return rows.map((r) => ({
      id: r.id,
      trackId: r.track_id,
      pilotName: r.pilot_name,
      totalTimeMs: r.total_time_ms,
      bestLapMs: r.best_lap_ms,
      cellsCollected: r.cells_collected,
      recordedAt: r.recorded_at,
    }));
  } catch {
    return null;
  }
}

export async function submitRemoteRun(payload: {
  trackId: TrackId;
  pilotName: string;
  totalTimeMs: number;
  bestLapMs: number;
  cellsCollected: number;
  ghost: GhostSample[];
}): Promise<boolean> {
  if (!BASE_URL) return false;
  try {
    const resp = await fetch(`${BASE_URL}/api/runs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        track_id: payload.trackId,
        pilot_name: payload.pilotName,
        total_time_ms: Math.round(payload.totalTimeMs),
        best_lap_ms: Math.round(payload.bestLapMs),
        cells_collected: payload.cellsCollected,
        ghost: payload.ghost.slice(0, 1200),
      }),
    });
    return resp.ok;
  } catch {
    return false;
  }
}
