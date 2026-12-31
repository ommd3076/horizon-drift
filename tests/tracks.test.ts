import { describe, expect, it } from "vitest";
import { computeAiInput } from "../src/game/ai";
import { createRacer } from "../src/game/physics";
import { TRACKS } from "../src/game/tracks";

describe("track validation & AI steering", () => {
  it("validates all circuits have closed geometry, checkpoints, boosts, and hazards", () => {
    for (const track of TRACKS) {
      expect(track.controlPoints.length).toBeGreaterThanOrEqual(8);
      expect(track.gates.some((g) => g.kind === "checkpoint")).toBe(true);
      expect(track.gates.some((g) => g.kind === "boost")).toBe(true);
      expect(track.hazards.length).toBeGreaterThanOrEqual(4);
      expect(track.trackWidth).toBeGreaterThan(16);
    }
  });

  it("steers AI rival away from an obstacle directly ahead", () => {
    const track = TRACKS[0];
    const hz = track.hazards[0];
    const ai = createRacer("ai_1", "Nova", false, 0x38bdf8, hz.lateralOffset);
    ai.progressT = hz.t - 0.025;
    ai.totalProgress = ai.progressT;
    const cmd = computeAiInput(ai, track, 0.2, 0, 0, 0);
    expect(cmd.input.accelerate).toBe(true);
    expect(cmd.input.left || cmd.input.right).toBe(true);
  });
});
