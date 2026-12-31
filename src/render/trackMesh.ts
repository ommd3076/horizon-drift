import * as THREE from "three";
import type { TrackSpec } from "../game/types";
import type { OrbitalSpline } from "./spline";

export function createTrackMesh(spline: OrbitalSpline, track: TrackSpec): THREE.Group {
  const group = new THREE.Group();
  const segments = 260;
  const halfW = track.trackWidth * 0.5;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const leftRailPts: THREE.Vector3[] = [];
  const rightRailPts: THREE.Vector3[] = [];
  const centerPts: THREE.Vector3[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const frame = spline.sampleFrame(t);
    const left = frame.position.clone().addScaledVector(frame.right, -halfW);
    const right = frame.position.clone().addScaledVector(frame.right, halfW);

    positions.push(left.x, left.y, left.z, right.x, right.y, right.z);
    uvs.push(0, t * 24, 1, t * 24);

    leftRailPts.push(left.clone().addScaledVector(frame.up, 0.9));
    rightRailPts.push(right.clone().addScaledVector(frame.up, 0.9));
    centerPts.push(frame.position.clone().addScaledVector(frame.up, 0.08));

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const deckGeom = new THREE.BufferGeometry();
  deckGeom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  deckGeom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  deckGeom.setIndex(indices);
  deckGeom.computeVertexNormals();

  const deckMat = new THREE.MeshStandardMaterial({
    color: track.primaryColor,
    roughness: 0.42,
    metalness: 0.62,
    side: THREE.DoubleSide,
  });
  group.add(new THREE.Mesh(deckGeom, deckMat));

  // Luminous guard rails and centerline strip for instant speed/bank readability.
  const railMat = new THREE.MeshBasicMaterial({ color: track.accentColor });
  const centerMat = new THREE.LineBasicMaterial({
    color: 0xe9eef5,
    transparent: true,
    opacity: 0.42,
  });

  for (const pts of [leftRailPts, rightRailPts]) {
    pts.pop();
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const tube = new THREE.TubeGeometry(curve, segments, 0.24, 6, true);
    group.add(new THREE.Mesh(tube, railMat));
  }

  const centerGeom = new THREE.BufferGeometry().setFromPoints(centerPts);
  group.add(new THREE.Line(centerGeom, centerMat));

  // Cross-ribbed distance chevrons beneath the deck.
  const ribGeom = new THREE.BoxGeometry(track.trackWidth + 1.4, 0.45, 0.85);
  const ribMat = new THREE.MeshStandardMaterial({
    color: 0x0f1724,
    roughness: 0.65,
    metalness: 0.5,
  });
  const ribCount = 44;
  const ribs = new THREE.InstancedMesh(ribGeom, ribMat, ribCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ribCount; i++) {
    const f = spline.sampleFrame(i / ribCount);
    dummy.position.copy(f.position).addScaledVector(f.up, -0.35);
    const m = new THREE.Matrix4().makeBasis(f.right, f.up, f.tangent.clone().negate());
    dummy.quaternion.setFromRotationMatrix(m);
    dummy.updateMatrix();
    ribs.setMatrixAt(i, dummy.matrix);
  }
  group.add(ribs);

  return group;
}
