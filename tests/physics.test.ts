import { describe, expect, it } from "vitest";
import { computeStandings, createRacer, stepRacerPhysics } from "../src/game/physics";
import { HELIOS_RING } from "../src/game/tracks/heliosRing";

const IDLE = { left: false, right: false, accelerate: false, brake: false, boost: false };

describe("orbital physics simulation", () => {
  it("accelerates, steers within track bounds, and banks ship", () => {
    const r = createRacer("p1", "You", true, 0xf59e0b, 0);
    const consumed = new Set<string>();
    for (let i = 0; i < 15; i++) {
      stepRacerPhysics(r, { ...IDLE, accelerate: true, right: true }, HELIOS_RING, 0.03, i * 30, consumed);
    }
    expect(r.speed).toBeGreaterThan(0.02);
    expect(r.lateral).toBeGreaterThan(0);
    expect(r.lateral).toBeLessThanOrEqual(HELIOS_RING.trackWidth * 0.5);
    expect(r.bankAngle).toBeLessThan(0);
  });

  it("applies hazard damage and respects hit cooldown", () => {
    const r = createRacer("p1", "You", true, 0xf59e0b, HELIOS_RING.hazards[0].lateralOffset);
    r.progressT = HELIOS_RING.hazards[0].t;
    r.totalProgress = r.progressT;
    r.speed = 0.06;
    const ev1 = stepRacerPhysics(r, IDLE, HELIOS_RING, 0.016, 1000, new Set());
    expect(ev1.hazardHit).toBe(true);
    expect(r.shield).toBeLessThan(100);
    const shieldAfter = r.shield;
    const ev2 = stepRacerPhysics(r, IDLE, HELIOS_RING, 0.016, 1016, new Set());
    expect(ev2.hazardHit).toBe(false);
    expect(r.shield).toBeCloseTo(shieldAfter, 1);
  });

  it("ranks finished racers ahead of still-racing pilots", () => {
    const a = createRacer("a", "A", true, 0xffffff, 0);
    const b = createRacer("b", "B", false, 0x00ffff, 0);
    a.finished = true;
    a.finishTimeMs = 40000;
    b.totalProgress = 2.9;
    const table = computeStandings([b, a]);
    expect(table[0].id).toBe("a");
    expect(table[0].position).toBe(1);
  });
});
