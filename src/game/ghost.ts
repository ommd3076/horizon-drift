import { lerp, ringDelta } from "./math";
import type { GhostSample, TrackId } from "./types";

const GHOST_PREFIX = "horizon_drift_ghost_v1:";

export class GhostRecorder {
  private samples: GhostSample[] = [];
  private lastSampleMs = -1000;

  reset(): void {
    this.samples = [];
    this.lastSampleMs = -1000;
  }

  record(timeMs: number, t: number, lateral: number, bank: number): void {
    if (timeMs - this.lastSampleMs < 80) return;
    this.lastSampleMs = timeMs;
    this.samples.push({
      timeMs: Math.round(timeMs),
      t: Number(t.toFixed(5)),
      lateral: Number(lateral.toFixed(2)),
      bank: Number(bank.toFixed(3)),
    });
  }

  getSamples(): GhostSample[] {
    return this.samples;
  }
}

export function interpolateGhost(
  samples: GhostSample[],
  timeMs: number
): GhostSample | null {
  if (samples.length < 2) return null;
  if (timeMs <= samples[0].timeMs) return samples[0];
  if (timeMs >= samples[samples.length - 1].timeMs) {
    return samples[samples.length - 1];
  }
  let lo = 0;
  let hi = samples.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].timeMs <= timeMs) lo = mid;
    else hi = mid;
  }
  const a = samples[lo];
  const b = samples[hi];
  const span = Math.max(1, b.timeMs - a.timeMs);
  const f = (timeMs - a.timeMs) / span;
  return {
    timeMs,
    t: a.t + ringDelta(a.t, b.t) * f,
    lateral: lerp(a.lateral, b.lateral, f),
    bank: lerp(a.bank, b.bank, f),
  };
}

export function loadGhost(trackId: TrackId): GhostSample[] {
  try {
    const raw = window.localStorage.getItem(`${GHOST_PREFIX}${trackId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGhost(trackId: TrackId, samples: GhostSample[]): void {
  try {
    window.localStorage.setItem(`${GHOST_PREFIX}${trackId}`, JSON.stringify(samples));
  } catch {
    // ignore storage quota failures
  }
}
