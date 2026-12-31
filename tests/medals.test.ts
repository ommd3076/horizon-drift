import { describe, expect, it } from "vitest";
import { computeSplitDeltaMs, evaluateMedal, formatDelta } from "../src/game/medals";
import { HELIOS_RING } from "../src/game/tracks/heliosRing";

describe("medal and split evaluation", () => {
  it("assigns Apex Gold, Orbital Silver, Flight Bronze, and Finisher tiers", () => {
    expect(evaluateMedal(HELIOS_RING.parTimeMs * 0.85, HELIOS_RING)).toBe("Apex Gold");
    expect(evaluateMedal(HELIOS_RING.parTimeMs * 1.0, HELIOS_RING)).toBe("Orbital Silver");
    expect(evaluateMedal(HELIOS_RING.parTimeMs * 1.15, HELIOS_RING)).toBe("Flight Bronze");
    expect(evaluateMedal(HELIOS_RING.parTimeMs * 1.5, HELIOS_RING)).toBe("Finisher");
  });

  it("formats positive and negative split deltas", () => {
    expect(formatDelta(computeSplitDeltaMs(22500, 42000, 0.5))).toBe("+1.50s");
    expect(formatDelta(computeSplitDeltaMs(19800, 42000, 0.5))).toBe("-1.20s");
  });
});
