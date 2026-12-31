import { describe, expect, it } from "vitest";
import { GhostRecorder, interpolateGhost } from "../src/game/ghost";

describe("ghost trajectory recorder & interpolation", () => {
  it("samples at 80ms cadence and interpolates across the 1->0 seam", () => {
    const recorder = new GhostRecorder();
    recorder.record(0, 0.98, -2, 0.1);
    recorder.record(40, 0.99, 0, 0.0); // dropped (< 80ms)
    recorder.record(100, 0.02, 2, -0.1);
    const samples = recorder.getSamples();
    expect(samples.length).toBe(2);

    const mid = interpolateGhost(samples, 50);
    expect(mid).not.toBeNull();
    expect(mid!.lateral).toBeCloseTo(0, 2);
    expect(mid!.bank).toBeCloseTo(0, 2);
    expect(mid!.t).toBeCloseTo(1.0, 2);
  });
});
