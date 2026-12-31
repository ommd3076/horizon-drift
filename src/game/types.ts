export type TrackId = "helios-ring" | "kepler-slalom" | "meridian-canyon";
export type GamePhase = "menu" | "countdown" | "racing" | "paused" | "finished";
export type CameraMode = "chase" | "cockpit" | "overview";

export interface Vec3Like {
  x: number;
  y: number;
  z: number;
}

export interface GateSpec {
  id: string;
  t: number;
  lateralOffset: number;
  kind: "checkpoint" | "boost" | "energy";
  radius: number;
}

export interface HazardSpec {
  id: string;
  t: number;
  lateralOffset: number;
  radius: number;
  heightOffset: number;
}

export interface TrackSpec {
  id: TrackId;
  name: string;
  subtitle: string;
  difficulty: "Cadet" | "Veteran" | "Apex";
  laps: number;
  trackWidth: number;
  primaryColor: number;
  accentColor: number;
  planetColor: number;
  controlPoints: Vec3Like[];
  gates: GateSpec[];
  hazards: HazardSpec[];
  parTimeMs: number;
}

export interface RacerState {
  id: string;
  name: string;
  isPlayer: boolean;
  color: number;
  progressT: number; // 0..1 continuous spline param
  lap: number; // 1..laps
  totalProgress: number; // lap - 1 + progressT
  lateral: number; // -halfWidth..halfWidth
  lateralVel: number;
  speed: number;
  boostEnergy: number; // 0..100
  boosting: boolean;
  boostTimer: number;
  shield: number; // 0..100
  hitCooldown: number;
  bankAngle: number;
  finished: boolean;
  finishTimeMs: number | null;
  bestLapMs: number | null;
  currentLapStartMs: number;
  cellsCollected: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  accelerate: boolean;
  brake: boolean;
  boost: boolean;
}

export interface GhostSample {
  timeMs: number;
  t: number;
  lateral: number;
  bank: number;
}

export interface LeaderboardEntry {
  id: string;
  trackId: TrackId;
  pilotName: string;
  totalTimeMs: number;
  bestLapMs: number;
  cellsCollected: number;
  recordedAt: string;
}

export interface HudSnapshot {
  phase: GamePhase;
  track: TrackSpec;
  countdownValue: number;
  elapsedMs: number;
  lap: number;
  totalLaps: number;
  position: number;
  totalRacers: number;
  speedKmh: number;
  boostEnergy: number;
  shield: number;
  bestLapMs: number | null;
  cellsCollected: number;
  wrongWay: boolean;
  eventLabel: string;
  cameraMode: CameraMode;
  muted: boolean;
  standings: {
    id: string;
    name: string;
    isPlayer: boolean;
    position: number;
    finished: boolean;
    finishTimeMs: number | null;
    bestLapMs: number | null;
  }[];
  minimapPoints: { x: number; y: number }[];
  minimapRacers: { x: number; y: number; isPlayer: boolean }[];
}
