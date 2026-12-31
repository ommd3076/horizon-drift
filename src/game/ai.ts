import { ringDelta } from "./math";
import type { InputState, RacerState, TrackSpec } from "./types";

export function computeAiInput(
  racer: RacerState,
  track: TrackSpec,
  playerProgress: number,
  phaseSeed: number,
  freq: number,
  elapsedSec: number
): { input: InputState; speedScale: number } {
  const halfWidth = track.trackWidth * 0.5 - 3.6;
  let targetLat = Math.sin(elapsedSec * freq + phaseSeed) * halfWidth * 0.55;

  // Dodge upcoming hazards smoothly.
  for (const hz of track.hazards) {
    const ahead = ringDelta(racer.progressT, hz.t);
    if (ahead > 0 && ahead < 0.065) {
      if (Math.abs(targetLat - hz.lateralOffset) < hz.radius + 2.8) {
        targetLat = hz.lateralOffset > 0 ? -halfWidth * 0.65 : halfWidth * 0.65;
      }
    }
  }

  // Aim toward nearby boost gates when clear.
  for (const gate of track.gates) {
    if (gate.kind !== "boost") continue;
    const ahead = ringDelta(racer.progressT, gate.t);
    if (ahead > 0.01 && ahead < 0.05) {
      targetLat = gate.lateralOffset;
      break;
    }
  }

  const diff = targetLat - racer.lateral;
  const behindPlayer = playerProgress - racer.totalProgress;
  // Gentle rubber-banding keeps orbital packs competitive without feeling unfair.
  const rubberBand = Math.max(0.86, Math.min(1.08, 1 + behindPlayer * 0.25));

  return {
    input: {
      left: diff < -0.7,
      right: diff > 0.7,
      accelerate: true,
      brake: false,
      boost: behindPlayer > 0.14 && racer.boostEnergy > 45,
    },
    speedScale: rubberBand,
  };
}
