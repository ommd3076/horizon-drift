import * as THREE from "three";
import { AI_PILOTS, PHYSICS } from "../game/constants";
import { computeAiInput } from "../game/ai";
import {
  GhostRecorder,
  interpolateGhost,
  loadGhost,
  saveGhost,
} from "../game/ghost";
import { InputController } from "../game/input";
import { recordLeaderboardRun } from "../game/leaderboard";
import { computeStandings, createRacer, stepRacerPhysics } from "../game/physics";
import { getTrackById } from "../game/tracks";
import type {
  CameraMode,
  GamePhase,
  GhostSample,
  HudSnapshot,
  InputState,
  RacerState,
  TrackId,
  TrackSpec,
} from "../game/types";
import { SoundEngine } from "../audio/synth";
import { updateCameraRig } from "./cameraRig";
import { createAmbientDebris } from "./debris";
import { disposeObjectTree } from "./dispose";
import { createStartPylons } from "./finishArch";
import { createTrackProps, type TrackProps } from "./gatesMesh";
import { createOrbitalPlanet } from "./planet";
import { createShipMesh, type ShipRig } from "./shipMesh";
import { createStarfield } from "./sky";
import { createSpeedStreaks, type SpeedStreakField } from "./speedLines";
import { OrbitalSpline } from "./spline";
import { createTrackMesh } from "./trackMesh";

const CAMERA_ORDER: CameraMode[] = ["chase", "cockpit", "overview"];

export class HorizonDriftEngine {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(60, 1, 0.2, 1600);
  private readonly worldGroup = new THREE.Group();
  private readonly sound = new SoundEngine();
  private readonly input: InputController;
  private readonly ghostRecorder = new GhostRecorder();
  private readonly onHud: (snapshot: HudSnapshot) => void;
  private readonly speedStreaks: SpeedStreakField;

  private track: TrackSpec = getTrackById("helios-ring");
  private spline: OrbitalSpline;
  private props: TrackProps | null = null;
  private shipRigs = new Map<string, ShipRig>();
  private ghostRig: ShipRig | null = null;
  private ghostPlayback: GhostSample[] = [];
  private racers: RacerState[] = [];
  private consumed = new Set<string>();

  private phase: GamePhase = "menu";
  private cameraMode: CameraMode = "chase";
  private elapsedMs = 0;
  private countdownSec = 3;
  private lastCountdownInt = 4;
  private eventLabel = "";
  private eventTimer = 0;
  private shakeAmount = 0;
  private lastFrameMs = 0;
  private rafId: number | null = null;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, onHud: (snapshot: HudSnapshot) => void) {
    this.onHud = onHud;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.scene.background = new THREE.Color(0x070b12);
    this.scene.fog = new THREE.FogExp2(0x070b12, 0.0014);

    this.scene.add(new THREE.AmbientLight(0xd8e6ff, 0.72));
    const sun = new THREE.DirectionalLight(0xffe7bd, 1.55);
    sun.position.set(160, 220, -140);
    this.scene.add(sun);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rim.position.set(-180, 40, 200);
    this.scene.add(rim);

    this.scene.add(createStarfield());
    this.scene.add(createAmbientDebris());
    this.speedStreaks = createSpeedStreaks();
    this.scene.add(this.speedStreaks.points);
    this.scene.add(this.worldGroup);

    this.spline = new OrbitalSpline(this.track);
    this.loadTrackScene(this.track.id);

    this.input = new InputController({
      onPause: () => this.togglePause(),
      onCamera: () => this.cycleCamera(),
      onMute: () => this.toggleMute(),
    });

    window.addEventListener("resize", this.handleResize);
    this.handleResize();
    this.lastFrameMs = performance.now();
    this.emitHud();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private handleResize = (): void => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };

  private loadTrackScene(trackId: TrackId): void {
    this.track = getTrackById(trackId);
    disposeObjectTree(this.worldGroup);
    this.worldGroup.clear();
    this.shipRigs.clear();
    this.ghostRig = null;

    this.spline = new OrbitalSpline(this.track);
    this.worldGroup.add(createOrbitalPlanet(this.track.planetColor));
    this.worldGroup.add(createTrackMesh(this.spline, this.track));
    this.worldGroup.add(createStartPylons(this.spline, this.track.trackWidth, this.track.accentColor));
    this.props = createTrackProps(this.spline, this.track);
    this.worldGroup.add(this.props.group);

    this.consumed.clear();
    this.racers = [
      createRacer("player", "You", true, this.track.accentColor, -2.6),
      ...AI_PILOTS.map((p, idx) =>
        createRacer(p.id, p.name, false, p.color, (idx - 0.5) * 3.8)
      ),
    ];

    for (const r of this.racers) {
      const rig = createShipMesh(r.color, false);
      this.shipRigs.set(r.id, rig);
      this.worldGroup.add(rig.group);
    }

    this.ghostPlayback = loadGhost(trackId);
    if (this.ghostPlayback.length > 2) {
      this.ghostRig = createShipMesh(0x22d3ee, true);
      this.worldGroup.add(this.ghostRig.group);
    }
    this.syncShipMeshes(0);
  }

  selectTrack(trackId: TrackId): void {
    this.loadTrackScene(trackId);
    this.emitHud();
  }

  startRace(): void {
    this.sound.unlock();
    this.loadTrackScene(this.track.id);
    this.ghostRecorder.reset();
    this.phase = "countdown";
    this.elapsedMs = 0;
    this.countdownSec = 3;
    this.lastCountdownInt = 4;
    this.eventLabel = "";
    this.eventTimer = 0;
    this.emitHud();
  }

  togglePause(): void {
    if (this.phase === "racing") this.phase = "paused";
    else if (this.phase === "paused") this.phase = "racing";
    else return;
    this.emitHud();
  }

  returnToMenu(): void {
    this.phase = "menu";
    this.sound.updateEngine(0, false, false);
    this.emitHud();
  }

  cycleCamera(): void {
    const idx = CAMERA_ORDER.indexOf(this.cameraMode);
    this.cameraMode = CAMERA_ORDER[(idx + 1) % CAMERA_ORDER.length];
    this.emitHud();
  }

  toggleMute(): void {
    this.sound.toggleMute();
    this.emitHud();
  }

  setTouchControl(key: keyof InputState, active: boolean): void {
    this.input.setTouchControl(key, active);
  }

  private showEvent(label: string): void {
    this.eventLabel = label;
    this.eventTimer = 1.4;
  }

  private syncShipMeshes(dt: number): void {
    for (const r of this.racers) {
      const rig = this.shipRigs.get(r.id);
      if (!rig) continue;
      const { position, frame } = this.spline.placeOnTrack(r.progressT, r.lateral, 1.85);
      rig.group.position.copy(position);
      const basis = new THREE.Matrix4().makeBasis(frame.right, frame.up, frame.tangent.clone().negate());
      rig.group.quaternion.setFromRotationMatrix(basis);
      rig.group.rotateZ(r.bankAngle);

      const scaleZ = r.boosting ? 1.85 : 0.7 + (r.speed / PHYSICS.maxNormalSpeed) * 0.6;
      rig.thrusterLeft.scale.set(1, scaleZ, 1);
      rig.thrusterRight.scale.set(1, scaleZ, 1);

      const shieldMat = rig.shieldShell.material as THREE.MeshBasicMaterial;
      shieldMat.opacity = r.hitCooldown > 0.45 ? 0.55 : Math.max(0, shieldMat.opacity - dt * 2.2);
    }

    if (this.ghostRig && this.phase === "racing") {
      const sample = interpolateGhost(this.ghostPlayback, this.elapsedMs);
      if (sample) {
        const { position, frame } = this.spline.placeOnTrack(sample.t, sample.lateral, 2.0);
        this.ghostRig.group.position.copy(position);
        const basis = new THREE.Matrix4().makeBasis(frame.right, frame.up, frame.tangent.clone().negate());
        this.ghostRig.group.quaternion.setFromRotationMatrix(basis);
        this.ghostRig.group.rotateZ(sample.bank);
      }
    }
  }

  private loop = (nowMs: number): void => {
    if (this.disposed) return;
    const dt = Math.min(PHYSICS.maxDeltaSec, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    if (this.eventTimer > 0) {
      this.eventTimer -= dt;
      if (this.eventTimer <= 0) this.eventLabel = "";
    }
    this.shakeAmount = Math.max(0, this.shakeAmount - dt * 3.5);

    if (this.props) {
      for (const cell of this.props.animatedCells) {
        cell.rotation.y += dt * 1.9;
        cell.rotation.x += dt * 0.9;
      }
      for (const hz of this.props.animatedHazards) {
        hz.rotation.y -= dt * 0.7;
      }
    }

    const player = this.racers[0];
    if (this.phase === "menu") {
      const orbitT = (nowMs * 0.000045) % 1;
      const frame = this.spline.sampleFrame(orbitT);
      this.camera.position
        .copy(frame.position)
        .addScaledVector(frame.up, 22)
        .addScaledVector(frame.right, 16);
      this.camera.up.set(0, 1, 0);
      this.camera.lookAt(this.spline.sampleFrame(orbitT + 0.06).position);
    } else if (this.phase === "countdown") {
      this.countdownSec -= dt;
      const cur = Math.ceil(this.countdownSec);
      if (cur !== this.lastCountdownInt && cur >= 1) {
        this.lastCountdownInt = cur;
        this.sound.playCountdown(false);
      }
      if (this.countdownSec <= 0) {
        this.phase = "racing";
        this.sound.playCountdown(true);
        this.showEvent("LAUNCH");
      }
      const { position, frame } = this.spline.placeOnTrack(player.progressT, player.lateral, 1.85);
      updateCameraRig(this.camera, this.cameraMode, position, frame, 0, 0, dt);
    } else if (this.phase === "racing") {
      this.elapsedMs += dt * 1000;
      const pInput = this.input.sample();
      const pEvents = stepRacerPhysics(player, pInput, this.track, dt, this.elapsedMs, this.consumed);
      this.ghostRecorder.record(this.elapsedMs, player.progressT, player.lateral, player.bankAngle);

      if (pEvents.boostGateHit) {
        this.sound.playBoost();
        this.showEvent("SLIPSTREAM BOOST");
      }
      if (pEvents.energyCollected) {
        this.sound.playEnergy();
        this.showEvent("+20% ENERGY CELL");
      }
      if (pEvents.hazardHit) {
        this.sound.playImpact();
        this.shakeAmount = 1.1;
        this.showEvent("SHIELD IMPACT");
      }
      if (pEvents.lapCompleted && !pEvents.finished) {
        this.sound.playLap(false);
        this.showEvent(`LAP ${player.lap} / ${this.track.laps}`);
      }
      if (pEvents.finished) {
        this.sound.playLap(true);
        this.phase = "finished";
        recordLeaderboardRun({
          trackId: this.track.id,
          pilotName: "Pilot",
          totalTimeMs: Math.round(player.finishTimeMs ?? this.elapsedMs),
          bestLapMs: Math.round(player.bestLapMs ?? this.elapsedMs / this.track.laps),
          cellsCollected: player.cellsCollected,
        });
        saveGhost(this.track.id, this.ghostRecorder.getSamples());
      }

      AI_PILOTS.forEach((profile, idx) => {
        const ai = this.racers[idx + 1];
        const aiCmd = computeAiInput(
          ai,
          this.track,
          player.totalProgress,
          idx * 2.1,
          profile.lineFreq,
          this.elapsedMs / 1000
        );
        stepRacerPhysics(
          ai,
          aiCmd.input,
          this.track,
          dt,
          this.elapsedMs,
          this.consumed,
          aiCmd.speedScale * profile.pace
        );
      });

      this.syncShipMeshes(dt);
      const { position, frame } = this.spline.placeOnTrack(player.progressT, player.lateral, 1.85);
      const speedRatio = Math.min(1, player.speed / PHYSICS.maxBoostSpeed);
      updateCameraRig(this.camera, this.cameraMode, position, frame, speedRatio, this.shakeAmount, dt);
      this.speedStreaks.update(position, player.boosting, dt);
      this.sound.updateEngine(speedRatio, player.boosting, true);
    } else if (this.phase === "finished") {
      stepRacerPhysics(
        player,
        { left: false, right: false, accelerate: false, brake: false, boost: false },
        this.track,
        dt,
        this.elapsedMs,
        this.consumed
      );
      this.syncShipMeshes(dt);
      const { position, frame } = this.spline.placeOnTrack(player.progressT, player.lateral, 1.85);
      updateCameraRig(this.camera, "overview", position, frame, 0.2, 0, dt);
      this.sound.updateEngine(0, false, false);
    } else {
      this.sound.updateEngine(0, false, false);
    }

    this.renderer.render(this.scene, this.camera);
    this.emitHud();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private emitHud(): void {
    const standings = computeStandings(this.racers);
    const player = this.racers[0];
    const playerRank = standings.find((s) => s.isPlayer)?.position ?? 1;
    this.onHud({
      phase: this.phase,
      track: this.track,
      countdownValue: Math.max(1, Math.ceil(this.countdownSec)),
      elapsedMs: this.elapsedMs,
      lap: player.lap,
      totalLaps: this.track.laps,
      position: playerRank,
      totalRacers: this.racers.length,
      speedKmh: Math.round(player.speed * PHYSICS.speedToKmh),
      boostEnergy: Math.round(player.boostEnergy),
      shield: Math.round(player.shield),
      bestLapMs: player.bestLapMs,
      cellsCollected: player.cellsCollected,
      wrongWay: false,
      eventLabel: this.eventLabel,
      cameraMode: this.cameraMode,
      muted: this.sound.isMuted(),
      standings,
      minimapPoints: this.spline.minimapPoints,
      minimapRacers: this.racers.map((r) => {
        const { position } = this.spline.placeOnTrack(r.progressT, r.lateral, 0);
        return { ...this.spline.projectToMinimap(position), isPlayer: r.isPlayer };
      }),
    });
  }

  dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener("resize", this.handleResize);
    this.input.dispose();
    this.sound.dispose();
    disposeObjectTree(this.scene);
    this.renderer.dispose();
  }
}
