import { PHYSICS } from "./constants";
import { clamp, damp, ringDelta, wrapT } from "./math";
import type { GateSpec, HazardSpec, InputState, RacerState, TrackSpec } from "./types";

export interface StepEvents {
  lapCompleted: boolean;
  finished: boolean;
  boostGateHit: boolean;
  energyCollected: boolean;
  hazardHit: boolean;
}

export function createRacer(
  id: string,
  name: string,
  isPlayer: boolean,
  color: number,
  startLateral: number
): RacerState {
  return {
    id,
    name,
    isPlayer,
    color,
    progressT: 0.992,
    lap: 1,
    totalProgress: -0.008,
    lateral: startLateral,
    lateralVel: 0,
    speed: 0,
    boostEnergy: 60,
    boosting: false,
    boostTimer: 0,
    shield: 100,
    hitCooldown: 0,
    bankAngle: 0,
    finished: false,
    finishTimeMs: null,
    bestLapMs: null,
    currentLapStartMs: 0,
    cellsCollected: 0,
  };
}

export function stepRacerPhysics(
  racer: RacerState,
  input: InputState,
  track: TrackSpec,
  dtRaw: number,
  elapsedMs: number,
  consumedIds: Set<string>,
  speedScale = 1
): StepEvents {
  const events: StepEvents = {
    lapCompleted: false,
    finished: false,
    boostGateHit: false,
    energyCollected: false,
    hazardHit: false,
  };
  if (racer.finished) {
    racer.speed = damp(racer.speed, PHYSICS.baseCruiseSpeed * 0.45, 2.5, Math.min(dtRaw, PHYSICS.maxDeltaSec));
    racer.progressT = wrapT(racer.progressT + racer.speed * Math.min(dtRaw, PHYSICS.maxDeltaSec));
    return events;
  }

  const dt = clamp(dtRaw, 0, PHYSICS.maxDeltaSec);
  const halfWidth = track.trackWidth * 0.5 - 1.8;

  if (racer.hitCooldown > 0) racer.hitCooldown = Math.max(0, racer.hitCooldown - dt);
  if (racer.boostTimer > 0) racer.boostTimer = Math.max(0, racer.boostTimer - dt);

  const manualBoost = input.boost && racer.boostEnergy > 1;
  racer.boosting = manualBoost || racer.boostTimer > 0;
  if (manualBoost) {
    racer.boostEnergy = Math.max(0, racer.boostEnergy - PHYSICS.boostDrainPerSec * dt);
  } else {
    racer.boostEnergy = Math.min(100, racer.boostEnergy + PHYSICS.boostRegenPerSec * dt);
  }

  const targetMax = (racer.boosting ? PHYSICS.maxBoostSpeed : PHYSICS.maxNormalSpeed) * speedScale;
  if (input.accelerate || racer.boosting) {
    racer.speed += (racer.boosting ? PHYSICS.accelerationRate * 1.9 : PHYSICS.accelerationRate) * dt;
  } else if (input.brake) {
    racer.speed -= PHYSICS.brakeRate * dt;
  } else {
    racer.speed = damp(racer.speed, PHYSICS.baseCruiseSpeed * speedScale, 1.2, dt);
  }
  racer.speed = clamp(racer.speed, 0.006, targetMax);

  if (racer.shield < 100 && racer.hitCooldown <= 0) {
    racer.shield = Math.min(100, racer.shield + PHYSICS.shieldRegenPerSec * dt);
  }

  const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (steer !== 0) {
    racer.lateralVel += steer * PHYSICS.lateralAccel * dt;
  } else {
    racer.lateralVel = damp(racer.lateralVel, 0, PHYSICS.lateralDamping, dt);
  }
  racer.lateralVel = clamp(racer.lateralVel, -PHYSICS.maxLateralSpeed, PHYSICS.maxLateralSpeed);
  racer.lateral += racer.lateralVel * dt;

  // Soft barrier bounce keeps craft inside the orbital ribbon.
  if (racer.lateral > halfWidth) {
    racer.lateral = halfWidth;
    racer.lateralVel = -Math.abs(racer.lateralVel) * 0.35;
  } else if (racer.lateral < -halfWidth) {
    racer.lateral = -halfWidth;
    racer.lateralVel = Math.abs(racer.lateralVel) * 0.35;
  }

  const targetBank = clamp(-racer.lateralVel * 0.036, -0.58, 0.58);
  racer.bankAngle = damp(racer.bankAngle, targetBank, 10, dt);

  const prevT = racer.progressT;
  racer.progressT = wrapT(prevT + racer.speed * dt);

  // Detect forward start/finish crossing (from >0.85 to <0.15).
  if (prevT > 0.85 && racer.progressT < 0.15) {
    if (racer.totalProgress >= 0.5) {
      const lapTime = elapsedMs - racer.currentLapStartMs;
      if (racer.bestLapMs === null || lapTime < racer.bestLapMs) {
        racer.bestLapMs = lapTime;
      }
      racer.currentLapStartMs = elapsedMs;
      events.lapCompleted = true;
      if (racer.lap >= track.laps) {
        racer.finished = true;
        racer.finishTimeMs = elapsedMs;
        events.finished = true;
      } else {
        racer.lap += 1;
      }
    } else {
      racer.currentLapStartMs = elapsedMs;
    }
  }

  racer.totalProgress = racer.totalProgress < 0 && racer.progressT > 0.85
    ? racer.progressT - 1
    : racer.lap - 1 + racer.progressT;

  // Check boost and energy gates.
  for (const gate of track.gates) {
    if (gate.kind === "checkpoint") continue;
    const key = `${racer.id}:${racer.lap}:${gate.id}`;
    if (consumedIds.has(key)) continue;
    if (checkGateOverlap(racer, gate)) {
      consumedIds.add(key);
      if (gate.kind === "boost") {
        racer.boostTimer = PHYSICS.boostGateDuration;
        racer.boostEnergy = Math.min(100, racer.boostEnergy + PHYSICS.boostGateGain);
        racer.speed = Math.min(PHYSICS.maxBoostSpeed * speedScale, racer.speed + 0.026);
        events.boostGateHit = true;
      } else if (gate.kind === "energy") {
        racer.boostEnergy = Math.min(100, racer.boostEnergy + PHYSICS.energyCellBoost);
        racer.cellsCollected += 1;
        events.energyCollected = true;
      }
    }
  }

  // Check hazard collisions.
  if (racer.hitCooldown <= 0) {
    for (const hazard of track.hazards) {
      if (checkHazardOverlap(racer, hazard)) {
        racer.shield = Math.max(0, racer.shield - PHYSICS.hazardDamage);
        racer.speed *= PHYSICS.hazardSpeedPenalty;
        racer.boostTimer = 0;
        racer.hitCooldown = PHYSICS.hazardCooldownSec;
        events.hazardHit = true;
        break;
      }
    }
  }

  return events;
}

export function checkGateOverlap(racer: RacerState, gate: GateSpec): boolean {
  const dt = Math.abs(ringDelta(racer.progressT, gate.t));
  const dl = Math.abs(racer.lateral - gate.lateralOffset);
  return dt < 0.014 && dl < gate.radius;
}

export function checkHazardOverlap(racer: RacerState, hazard: HazardSpec): boolean {
  const dt = Math.abs(ringDelta(racer.progressT, hazard.t));
  const dl = Math.abs(racer.lateral - hazard.lateralOffset);
  return dt < 0.011 && dl < hazard.radius + 1.1;
}

export function computeStandings(racers: RacerState[]) {
  const sorted = [...racers].sort((a, b) => {
    if (a.finished && b.finished) {
      return (a.finishTimeMs ?? Infinity) - (b.finishTimeMs ?? Infinity);
    }
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    return b.totalProgress - a.totalProgress;
  });
  return sorted.map((racer, idx) => ({
    id: racer.id,
    name: racer.name,
    isPlayer: racer.isPlayer,
    position: idx + 1,
    finished: racer.finished,
    finishTimeMs: racer.finishTimeMs,
    bestLapMs: racer.bestLapMs,
  }));
}
