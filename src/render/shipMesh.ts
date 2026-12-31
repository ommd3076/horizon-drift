import * as THREE from "three";

export interface ShipRig {
  group: THREE.Group;
  thrusterLeft: THREE.Mesh;
  thrusterRight: THREE.Mesh;
  shieldShell: THREE.Mesh;
}

export function createShipMesh(accentColor: number, isGhost = false): ShipRig {
  const group = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({
    color: isGhost ? 0x22d3ee : 0xe9eef5,
    metalness: 0.68,
    roughness: 0.28,
    transparent: isGhost,
    opacity: isGhost ? 0.34 : 1,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: new THREE.Color(accentColor).multiplyScalar(isGhost ? 0.15 : 0.35),
    metalness: 0.4,
    roughness: 0.35,
    transparent: isGhost,
    opacity: isGhost ? 0.25 : 1,
  });

  // Tapered fuselage nose pointing along -Z.
  const fuselage = new THREE.Mesh(new THREE.ConeGeometry(0.95, 4.6, 6), hullMat);
  fuselage.rotation.x = -Math.PI * 0.5;
  fuselage.position.z = -0.35;
  group.add(fuselage);

  // Swept delta wings.
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 1.4);
  wingShape.lineTo(2.7, -1.6);
  wingShape.lineTo(2.1, -2.0);
  wingShape.lineTo(0, -1.0);
  wingShape.lineTo(-2.1, -2.0);
  wingShape.lineTo(-2.7, -1.6);
  wingShape.closePath();

  const wings = new THREE.Mesh(
    new THREE.ExtrudeGeometry(wingShape, { depth: 0.2, bevelEnabled: false }),
    trimMat
  );
  wings.rotation.x = -Math.PI * 0.5;
  wings.position.set(0, -0.1, 0.2);
  group.add(wings);

  // Canopy.
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 16, 12),
    new THREE.MeshStandardMaterial({
      color: 0x0b1524,
      roughness: 0.12,
      metalness: 0.9,
      transparent: isGhost,
      opacity: isGhost ? 0.3 : 1,
    })
  );
  canopy.scale.set(0.85, 0.55, 1.6);
  canopy.position.set(0, 0.42, -0.45);
  group.add(canopy);

  // Dual thruster cones.
  const coneGeom = new THREE.ConeGeometry(0.32, 1.6, 12);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: isGhost ? 0.18 : 0.85,
  });
  const thrusterLeft = new THREE.Mesh(coneGeom, coneMat);
  thrusterLeft.rotation.x = Math.PI * 0.5;
  thrusterLeft.position.set(-0.56, 0, 2.35);

  const thrusterRight = new THREE.Mesh(coneGeom, coneMat.clone());
  thrusterRight.rotation.x = Math.PI * 0.5;
  thrusterRight.position.set(0.56, 0, 2.35);
  group.add(thrusterLeft, thrusterRight);

  // Subtle damage/shield flash shell.
  const shieldShell = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 18, 12),
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0,
      wireframe: true,
    })
  );
  shieldShell.scale.set(1.15, 0.55, 1.35);
  group.add(shieldShell);

  return { group, thrusterLeft, thrusterRight, shieldShell };
}
