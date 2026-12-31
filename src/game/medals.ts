import type { TrackSpec } from "./types";

export type MedalTier = "Apex Gold" | "Orbital Silver" | "Flight Bronze" | "Finisher";

export function evaluateMedal(totalTimeMs: number, track: TrackSpec): MedalTier {
  if (totalTimeMs <= track.parTimeMs * 0.92) return "Apex Gold";
  if (totalTimeMs <= track.parTimeMs * 1.05) return "Orbital Silver";
  if (totalTimeMs <= track.parTimeMs * 1.2) return "Flight Bronze";
  return "Finisher";
}

export function computeSplitDeltaMs(currentMs: number, parMs: number, fraction: number): number {
  return Math.round(currentMs - parMs * fraction);
}

export function formatDelta(deltaMs: number): string {
  const sign = deltaMs > 0 ? "+" : "-";
  return `${sign}${(Math.abs(deltaMs) / 1000).toFixed(2)}s`;
}
