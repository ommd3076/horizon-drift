import { describe, expect, it } from "vitest";
import { clamp, damp, ringDelta, wrapT } from "../src/game/math";
import { formatOrdinal, formatRaceTime } from "../src/game/format";
import { createRng } from "../src/game/rng";

describe("math helpers", () => {
  it("wraps negative and overflow spline parameters cleanly", () => {
    expect(wrapT(1.25)).toBeCloseTo(0.25);
    expect(wrapT(-0.1)).toBeCloseTo(0.9);
  });

  it("computes shortest signed periodic delta across the seam", () => {
    expect(ringDelta(0.95, 0.05)).toBeCloseTo(0.1);
    expect(ringDelta(0.05, 0.95)).toBeCloseTo(-0.1);
  });

  it("clamps and damps deterministically", () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(damp(0, 10, 100, 1)).toBeCloseTo(10, 4);
  });

  it("produces repeatable PRNG sequences for the same seed", () => {
    const a = createRng(1337);
    const b = createRng(1337);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe("formatters", () => {
  it("formats race times with milliseconds", () => {
    expect(formatRaceTime(62345)).toBe("01:02.345");
    expect(formatRaceTime(null)).toBe("--:--.---");
  });

  it("formats ordinal race positions", () => {
    expect(formatOrdinal(1)).toBe("1st");
    expect(formatOrdinal(2)).toBe("2nd");
    expect(formatOrdinal(3)).toBe("3rd");
    expect(formatOrdinal(11)).toBe("11th");
    expect(formatOrdinal(21)).toBe("21st");
  });
});
