import * as THREE from "three";
import { clamp, lerp } from "../game/math";
import type { CameraMode } from "../game/types";
import type { TrackFrame } from "./spline";

export function updateCameraRig(
  camera: THREE.PerspectiveCamera,
  mode: CameraMode,
  shipPos: THREE.Vector3,
  frame: TrackFrame,
  speedRatio: number,
  shakeAmount: number,
  dt: number
): void {
  const targetFov = mode === "cockpit" ? 72 + speedRatio * 14 : 58 + speedRatio * 12;
  camera.fov = lerp(camera.fov, targetFov, clamp(dt * 6, 0, 1));
  camera.updateProjectionMatrix();

  const desiredPos = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();

  if (mode === "cockpit") {
    desiredPos
      .copy(shipPos)
      .addScaledVector(frame.up, 1.35)
      .addScaledVector(frame.tangent, 1.2);
    lookTarget
      .copy(shipPos)
      .addScaledVector(frame.tangent, 38)
      .addScaledVector(frame.up, 0.4);
  } else if (mode === "overview") {
    desiredPos
      .copy(shipPos)
      .addScaledVector(frame.tangent, -26)
      .addScaledVector(frame.up, 22);
    lookTarget.copy(shipPos).addScaledVector(frame.tangent, 18);
  } else {
    desiredPos
      .copy(shipPos)
      .addScaledVector(frame.tangent, -13.5 - speedRatio * 3)
      .addScaledVector(frame.up, 5.4);
    lookTarget
      .copy(shipPos)
      .addScaledVector(frame.tangent, 16)
      .addScaledVector(frame.up, 0.6);
  }

  if (shakeAmount > 0.001) {
    desiredPos.x += (Math.random() - 0.5) * shakeAmount;
    desiredPos.y += (Math.random() - 0.5) * shakeAmount;
  }

  const alpha = mode === "cockpit" ? 1 : clamp(dt * 11, 0, 1);
  camera.position.lerp(desiredPos, alpha);
  camera.up.lerp(frame.up, clamp(dt * 8, 0, 1));
  camera.lookAt(lookTarget);
}
