import * as THREE from "three";
import { createRng } from "../game/rng";

export function createAmbientDebris(seed = 2026, count = 85): THREE.InstancedMesh {
  const rng = createRng(seed);
  const geom = new THREE.IcosahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.88,
    metalness: 0.15,
  });
  const mesh = new THREE.InstancedMesh(geom, mat, count);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < count; i++) {
    const angle = rng() * Math.PI * 2;
    const dist = 250 + rng() * 240;
    const y = (rng() - 0.5) * 180;
    dummy.position.set(Math.cos(angle) * dist, y, Math.sin(angle) * dist);
    dummy.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
    const s = 3 + rng() * 14;
    dummy.scale.set(s, s * (0.65 + rng() * 0.5), s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  return mesh;
}
