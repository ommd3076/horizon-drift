export const PHYSICS = {
  baseCruiseSpeed: 0.032, // spline units / sec
  maxNormalSpeed: 0.072,
  maxBoostSpeed: 0.118,
  accelerationRate: 0.048,
  brakeRate: 0.068,
  dragRate: 0.022,
  lateralAccel: 42,
  lateralDamping: 7.2,
  maxLateralSpeed: 18,
  boostDrainPerSec: 36,
  boostRegenPerSec: 7.5,
  boostGateGain: 28,
  boostGateDuration: 1.35,
  energyCellBoost: 20,
  hazardDamage: 24,
  hazardSpeedPenalty: 0.58,
  hazardCooldownSec: 0.85,
  shieldRegenPerSec: 2.2,
  speedToKmh: 12400,
  maxDeltaSec: 0.05,
} as const;

export const AI_PILOTS = [
  { id: "ai_nova", name: "Nova-7", color: 0x38bdf8, pace: 0.91, lineFreq: 1.2 },
  { id: "ai_kestrel", name: "Kestrel", color: 0xfb7185, pace: 0.86, lineFreq: 1.6 },
  { id: "ai_vex", name: "Vex-04", color: 0x34d399, pace: 0.81, lineFreq: 0.9 },
] as const;
