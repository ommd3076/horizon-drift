import * as THREE from "three";
import type { OrbitalSpline } from "./spline";

export function createStartPylons(spline: OrbitalSpline, trackWidth: number, color: number): THREE.Group {
  const group = new THREE.Group();
  const frame = spline.sampleFrame(0);
  const half = trackWidth * 0.5 + 1.5;

  const towerGeom = new THREE.CylinderGeometry(0.45, 0.75, 16, 8);
  const towerMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.65,
    roughness: 0.35,
  });
  const beaconGeom = new THREE.SphereGeometry(0.85, 12, 12);
  const beaconMat = new THREE.MeshBasicMaterial({ color });

  for (const side of [-1, 1]) {
    const base = frame.position
      .clone()
      .addScaledVector(frame.right, side * half)
      .addScaledVector(frame.up, 8);
    const tower = new THREE.Mesh(towerGeom, towerMat);
    tower.position.copy(base);
    const beacon = new THREE.Mesh(beaconGeom, beaconMat);
    beacon.position.copy(base).addScaledVector(frame.up, 8.6);
    group.add(tower, beacon);
  }
  return group;
}
