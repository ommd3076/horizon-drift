import * as THREE from "three";
import { createRng } from "../game/rng";

export interface SpeedStreakField {
  points: THREE.Points;
  update: (shipPos: THREE.Vector3, boosting: boolean, dt: number) => void;
}

export function createSpeedStreaks(count = 160): SpeedStreakField {
  const rng = createRng(9001);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rng() - 0.5) * 44;
    positions[i * 3 + 1] = (rng() - 0.5) * 24;
    positions[i * 3 + 2] = (rng() - 0.5) * 90;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0x22d3ee,
    size: 0.45,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const points = new THREE.Points(geometry, material);

  function update(shipPos: THREE.Vector3, boosting: boolean, dt: number): void {
    const targetOpacity = boosting ? 0.65 : 0;
    material.opacity += (targetOpacity - material.opacity) * Math.min(1, dt * 8);
    points.visible = material.opacity > 0.02;
    if (!points.visible) return;
    points.position.copy(shipPos);
    const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let z = attr.getZ(i) + dt * 110;
      if (z > 45) z = -45;
      attr.setZ(i, z);
    }
    attr.needsUpdate = true;
  }

  return { points, update };
}
