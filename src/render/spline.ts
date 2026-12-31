import * as THREE from "three";
import type { TrackSpec } from "../game/types";
import { wrapT } from "../game/math";

export interface TrackFrame {
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  right: THREE.Vector3;
  up: THREE.Vector3;
}

const WORLD_UP = new THREE.Vector3(0, 1, 0);

export class OrbitalSpline {
  readonly curve: THREE.CatmullRomCurve3;
  readonly length: number;
  readonly minimapPoints: { x: number; y: number }[];

  constructor(track: TrackSpec) {
    const pts = track.controlPoints.map((p) => new THREE.Vector3(p.x, p.y, p.z));
    this.curve = new THREE.CatmullRomCurve3(pts, true, "centripetal", 0.5);
    this.length = this.curve.getLength();
    this.minimapPoints = this.computeMinimap(96);
  }

  sampleFrame(rawT: number): TrackFrame {
    const t = wrapT(rawT);
    const position = this.curve.getPointAt(t);
    const tangent = this.curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, WORLD_UP);
    if (right.lengthSq() < 0.0001) right.set(1, 0, 0);
    right.normalize();
    const up = new THREE.Vector3().crossVectors(right, tangent).normalize();
    return { position, tangent, right, up };
  }

  placeOnTrack(rawT: number, lateral: number, heightOffset = 1.6): {
    position: THREE.Vector3;
    frame: TrackFrame;
  } {
    const frame = this.sampleFrame(rawT);
    const position = frame.position
      .clone()
      .addScaledVector(frame.right, lateral)
      .addScaledVector(frame.up, heightOffset);
    return { position, frame };
  }

  projectToMinimap(position: THREE.Vector3): { x: number; y: number } {
    return this.toNorm(position.x, position.z);
  }

  private bounds = { minX: -220, maxX: 220, minZ: -220, maxZ: 220 };

  private toNorm(x: number, z: number): { x: number; y: number } {
    const spanX = Math.max(1, this.bounds.maxX - this.bounds.minX);
    const spanZ = Math.max(1, this.bounds.maxZ - this.bounds.minZ);
    const span = Math.max(spanX, spanZ);
    const padX = (span - spanX) * 0.5;
    const padZ = (span - spanZ) * 0.5;
    return {
      x: 10 + ((x - this.bounds.minX + padX) / span) * 80,
      y: 10 + ((z - this.bounds.minZ + padZ) / span) * 80,
    };
  }

  private computeMinimap(samples: number): { x: number; y: number }[] {
    const raw: THREE.Vector3[] = [];
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let i = 0; i < samples; i++) {
      const p = this.curve.getPointAt(i / samples);
      raw.push(p);
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minZ = Math.min(minZ, p.z);
      maxZ = Math.max(maxZ, p.z);
    }
    this.bounds = { minX, maxX, minZ, maxZ };
    return raw.map((p) => this.toNorm(p.x, p.z));
  }
}
