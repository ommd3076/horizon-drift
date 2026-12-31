import * as THREE from "three";

const ATMOSPHERE_VERT = `
varying vec3 vNormal;
varying vec3 vViewDir;
void main() {
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPos.xyz);
  gl_Position = projectionMatrix * mvPos;
}
`;

const ATMOSPHERE_FRAG = `
uniform vec3 uColor;
varying vec3 vNormal;
varying vec3 vViewDir;
void main() {
  float rim = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 3.2);
  gl_FragColor = vec4(uColor, rim * 0.72);
}
`;

export function createOrbitalPlanet(accentHex: number): THREE.Group {
  const group = new THREE.Group();
  group.position.set(0, -175, -360);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(148, 48, 36),
    new THREE.MeshStandardMaterial({
      color: 0x16202e,
      roughness: 0.85,
      metalness: 0.1,
      emissive: new THREE.Color(accentHex).multiplyScalar(0.18),
    })
  );
  group.add(core);

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(156, 48, 36),
    new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERT,
      fragmentShader: ATMOSPHERE_FRAG,
      uniforms: {
        uColor: { value: new THREE.Color(accentHex) },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    })
  );
  group.add(atmosphere);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(186, 252, 96),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })
  );
  ring.rotation.x = Math.PI * 0.42;
  ring.rotation.y = 0.24;
  group.add(ring);

  return group;
}
