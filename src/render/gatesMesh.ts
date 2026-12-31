import * as THREE from "three";
import type { TrackSpec } from "../game/types";
import type { OrbitalSpline } from "./spline";

export interface TrackProps {
  group: THREE.Group;
  animatedCells: THREE.Mesh[];
  animatedHazards: THREE.Mesh[];
}

export function createTrackProps(spline: OrbitalSpline, track: TrackSpec): TrackProps {
  const group = new THREE.Group();
  const animatedCells: THREE.Mesh[] = [];
  const animatedHazards: THREE.Mesh[] = [];

  for (const gate of track.gates) {
    const { position, frame } = spline.placeOnTrack(
      gate.t,
      gate.lateralOffset,
      gate.kind === "checkpoint" ? 5.5 : 2.3
    );
    const basis = new THREE.Matrix4().makeBasis(frame.right, frame.up, frame.tangent.clone().negate());
    const quat = new THREE.Quaternion().setFromRotationMatrix(basis);

    if (gate.kind === "checkpoint") {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(track.trackWidth * 0.52, 0.55, 10, 48, Math.PI),
        new THREE.MeshStandardMaterial({
          color: gate.t === 0 ? 0xf59e0b : 0xe9eef5,
          emissive: new THREE.Color(gate.t === 0 ? 0xf59e0b : 0x38bdf8).multiplyScalar(0.35),
          metalness: 0.5,
          roughness: 0.35,
        })
      );
      arch.position.copy(frame.position).addScaledVector(frame.up, 0.2);
      arch.quaternion.copy(quat);
      group.add(arch);
    } else if (gate.kind === "boost") {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(4.2, 0.34, 12, 32),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee })
      );
      ring.position.copy(position);
      ring.quaternion.copy(quat);
      group.add(ring);
    } else {
      const cell = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.4, 0),
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: new THREE.Color(0x10b981).multiplyScalar(0.65),
          metalness: 0.3,
          roughness: 0.2,
        })
      );
      cell.position.copy(position);
      group.add(cell);
      animatedCells.push(cell);
    }
  }

  for (const hz of track.hazards) {
    const { position } = spline.placeOnTrack(hz.t, hz.lateralOffset, hz.heightOffset);
    const pylon = new THREE.Mesh(
      new THREE.DodecahedronGeometry(hz.radius * 0.72, 0),
      new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: new THREE.Color(0xb91c1c).multiplyScalar(0.45),
        roughness: 0.48,
        metalness: 0.35,
      })
    );
    pylon.position.copy(position);
    group.add(pylon);
    animatedHazards.push(pylon);
  }

  return { group, animatedCells, animatedHazards };
}
