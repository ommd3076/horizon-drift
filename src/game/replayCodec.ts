import type { GhostSample, TrackId } from "./types";

export interface ReplayPayload {
  version: 1;
  trackId: TrackId;
  pilotName: string;
  samples: GhostSample[];
}

export function encodeReplay(payload: ReplayPayload): string {
  return JSON.stringify(payload);
}

export function decodeReplay(raw: string): ReplayPayload {
  const parsed = JSON.parse(raw) as Partial<ReplayPayload>;
  if (parsed.version !== 1 || !parsed.trackId || !Array.isArray(parsed.samples)) {
    throw new Error("Invalid replay payload format.");
  }
  if (parsed.samples.length === 0 || parsed.samples.length > 2000) {
    throw new Error("Replay sample count out of bounds.");
  }
  for (const s of parsed.samples) {
    if (
      typeof s.timeMs !== "number" ||
      typeof s.t !== "number" ||
      typeof s.lateral !== "number" ||
      typeof s.bank !== "number"
    ) {
      throw new Error("Malformed ghost telemetry sample.");
    }
  }
  return {
    version: 1,
    trackId: parsed.trackId,
    pilotName: String(parsed.pilotName ?? "Pilot").slice(0, 24),
    samples: parsed.samples,
  };
}
