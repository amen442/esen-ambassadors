import { useEffect, useMemo, useRef } from "react";
import { useTexture } from "@react-three/drei";
import { Color, DoubleSide, FrontSide, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, ShaderMaterial, type Group } from "three";
import { palette } from "../materials/palette";
import { ease, portalState, type DeviceTier } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";

const LOGO = "/images/logo-light.webp";
const W = 3.4;
const H = (W * 1024) / 953;
const DEPTH = 0.26;
const TAU = Math.PI * 2;
const SPIN_EVERY = 9; // seconds between full turns
const SPIN_TIME = 1.8; // duration of a turn

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const frag = /* glsl */ `
  uniform sampler2D map; uniform float uTime; uniform float uEnergy;
  uniform vec3 uBase; uniform vec3 uHi;
  varying vec2 vUv;
  void main() {
    vec4 t = texture2D(map, vUv);
    if (t.a < 0.5) discard;
    float p = vUv.x * 0.8 + vUv.y * 0.45;
    float pos = fract(uTime * 0.2) * 2.6 - 0.7;
    float band = 1.0 - smoothstep(0.0, 0.08, abs(p - pos));
    // Bright enough to feed the bloom: the emblem IS the energy source now.
    vec3 c = mix(uBase, uHi, band) * (0.55 + uEnergy * 1.1);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * The ESEN Ambassadors emblem as the portal's core: the transparent logo extruded by stacking
 * alpha-cut layers. Sways, turns fully every few seconds and glows with the core energy.
 */
export default function CoreEmblem({ tier }: { tier: DeviceTier }) {
  const tex = useTexture(LOGO);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  const spin = useRef<Group>(null);

  const res = useMemo(() => {
    const layers = tier === "low" ? 12 : 22;
    const geo = new PlaneGeometry(W, H);
    const face = () =>
      new ShaderMaterial({
        uniforms: {
          map: { value: tex }, uTime: { value: 0 }, uEnergy: { value: 0 },
          uBase: { value: new Color("#BFD3FF") }, uHi: { value: palette.stellar.clone().multiplyScalar(2.2) },
        },
        vertexShader: vert, fragmentShader: frag, side: FrontSide,
      });
    const faces = [face(), face()];
    const sides = Array.from({ length: layers }, (_, i) => {
      const t = Math.abs(i / (layers - 1) - 0.5) * 2;
      return new MeshBasicMaterial({ map: tex, color: palette.navy.clone().lerp(palette.electric, 0.4 + t * 0.6), alphaTest: 0.5, side: DoubleSide });
    });
    return { geo, faces, sides, layers };
  }, [tex, tier]);

  useEffect(() => () => { res.geo.dispose(); res.faces.forEach((m) => m.dispose()); res.sides.forEach((m) => m.dispose()); }, [res]);

  useSceneFrame((elapsed) => {
    const { reduced, energy, charge } = portalState;
    const t = elapsed;
    res.faces.forEach((m) => { m.uniforms.uTime.value = t; m.uniforms.uEnergy.value = energy; });
    if (reduced) { spin.current!.rotation.set(0, 0, 0); return; }
    // Full turn every SPIN_EVERY seconds (eased), on top of a gentle sway; hovering the CTA adds a lean.
    const cycle = Math.floor(t / SPIN_EVERY);
    const ph = Math.min((t % SPIN_EVERY) / SPIN_TIME, 1);
    const turn = (cycle + ease.inOutCubic(ph)) * TAU;
    spin.current!.rotation.y = turn + Math.sin(t * 0.55) * 0.32 + charge * 0.25;
    spin.current!.rotation.x = Math.sin(t * 0.4) * 0.08;
  });

  return (
    <group ref={spin}>
      <mesh geometry={res.geo} material={res.faces[0]} position-z={DEPTH / 2 + 0.001} />
      <mesh geometry={res.geo} material={res.faces[1]} position-z={-DEPTH / 2 - 0.001} rotation-y={Math.PI} />
      {res.sides.map((m, i) => (
        <mesh key={i} geometry={res.geo} material={m} position-z={DEPTH / 2 - (i / (res.layers - 1)) * DEPTH} />
      ))}
    </group>
  );
}
