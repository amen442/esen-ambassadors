import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, FrontSide, MathUtils, MeshBasicMaterial,
  PlaneGeometry, SRGBColorSpace, ShaderMaterial, type Group, type Mesh, type Points,
} from "three";
import { palette } from "@/three/materials/palette";
import { useInView } from "@/hooks/useInView";

/* The ESEN emblem as a 3D object: the transparent logo is extruded by stacking alpha-cut layers,
 * so every stroke (wolf, lettering, ring) gets real thickness. Pointer tilts it, drag or click spins it. */

const LOGO = "/images/logo-light.webp";
const W = 2.3;
const H = (W * 1024) / 953;
const LAYERS = 26;
const DEPTH = 0.18;
const TAU = Math.PI * 2;

type Spin = { angle: number; vel: number; dragging: boolean; hover: number; kickAt: number };

const faceVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const faceFrag = /* glsl */ `
  uniform sampler2D map; uniform float uTime; uniform float uGlow;
  uniform vec3 uBase; uniform vec3 uHi;
  varying vec2 vUv;
  void main() {
    vec4 t = texture2D(map, vUv);
    if (t.a < 0.5) discard;
    // Diagonal light sweep travelling across the face every few seconds.
    float p = vUv.x * 0.8 + vUv.y * 0.45;
    float pos = fract(uTime * 0.22) * 2.6 - 0.7;
    float band = 1.0 - smoothstep(0.0, 0.09, abs(p - pos));
    vec3 c = mix(uBase, uHi, band * 0.9) * (1.0 + uGlow * 0.35);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

function Emblem({ spin }: { spin: React.MutableRefObject<Spin> }) {
  const tex = useTexture(LOGO);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;

  const group = useRef<Group>(null);
  const tilt = useRef<Group>(null);

  const { geo, faces, layers } = useMemo(() => {
    const geo = new PlaneGeometry(W, H);
    const mkFace = () =>
      new ShaderMaterial({
        uniforms: {
          map: { value: tex }, uTime: { value: 0 }, uGlow: { value: 0 },
          uBase: { value: new Color("#C9D6FF") }, uHi: { value: palette.stellar.clone().multiplyScalar(1.6) },
        },
        vertexShader: faceVert, fragmentShader: faceFrag, side: FrontSide,
      });
    const faces = [mkFace(), mkFace()];
    // Inner layers form the "sides": deep electric blue toward the core, lighter at the rims.
    const layers = Array.from({ length: LAYERS }, (_, i) => {
      const t = Math.abs(i / (LAYERS - 1) - 0.5) * 2; // 1 at rims, 0 in the middle
      const color = palette.navy.clone().lerp(palette.electric, 0.35 + t * 0.65);
      return new MeshBasicMaterial({ map: tex, color, alphaTest: 0.5, side: DoubleSide });
    });
    return { geo, faces, layers };
  }, [tex]);

  useEffect(() => () => { geo.dispose(); faces.forEach((m) => m.dispose()); layers.forEach((m) => m.dispose()); }, [geo, faces, layers]);

  useFrame((state, dt) => {
    const s = spin.current;
    const d = Math.min(dt, 1 / 30);
    const t = state.clock.elapsedTime;

    // Periodic flourish: a full turn every ~9 s when idle.
    if (!s.dragging && t - s.kickAt > 9) { s.vel += 13; s.kickAt = t; }

    if (!s.dragging) {
      // Damped spring toward the nearest upright position: spins freely, then settles with a wobble.
      const target = Math.round(s.angle / TAU) * TAU;
      s.vel += (-(s.angle - target) * 9 - s.vel * 2.1) * d;
      s.angle += s.vel * d;
    }

    const g = group.current!, k = tilt.current!;
    g.rotation.y = s.angle;
    k.rotation.x = MathUtils.lerp(k.rotation.x, -state.pointer.y * 0.28, 0.06);
    k.rotation.y = MathUtils.lerp(k.rotation.y, state.pointer.x * 0.4 + Math.sin(t * 0.6) * 0.08, 0.06);
    k.position.y = Math.sin(t * 1.1) * 0.06;

    const glow = s.hover + Math.min(Math.abs(s.vel) / 10, 1);
    faces.forEach((m) => { m.uniforms.uTime.value = t; m.uniforms.uGlow.value = glow; });
  });

  return (
    <group ref={tilt}>
      <group ref={group}>
        <mesh geometry={geo} material={faces[0]} position-z={DEPTH / 2 + 0.001} />
        {/* Back face turned around so the lettering reads correctly from behind */}
        <mesh geometry={geo} material={faces[1]} position-z={-DEPTH / 2 - 0.001} rotation-y={Math.PI} />
        {layers.map((m, i) => (
          <mesh key={i} geometry={geo} material={m} position-z={DEPTH / 2 - (i / (LAYERS - 1)) * DEPTH} />
        ))}
      </group>
    </group>
  );
}

function Orbits({ spin }: { spin: React.MutableRefObject<Spin> }) {
  const rings = useRef<(Mesh | null)[]>([]);
  const sats = useRef<(Mesh | null)[]>([]);
  const cfg = useMemo(
    () => [
      { r: 1.55, tilt: [1.25, 0.2, 0], speed: 0.35, color: palette.cyan, op: 0.55 },
      { r: 1.7, tilt: [1.6, -0.55, 0.3], speed: -0.22, color: palette.electric, op: 0.7 },
      { r: 1.85, tilt: [0.9, 0.7, -0.2], speed: 0.15, color: palette.ice, op: 0.3 },
    ],
    [],
  );
  useFrame((_, dt) => {
    const boost = 1 + spin.current.hover * 2.5 + Math.min(Math.abs(spin.current.vel) / 6, 2);
    cfg.forEach((c, i) => {
      const ring = rings.current[i];
      if (ring) ring.rotation.z += c.speed * dt * boost;
      const sat = sats.current[i];
      if (sat) sat.rotation.z += c.speed * 2.2 * dt * boost;
    });
  });
  return (
    <>
      {cfg.map((c, i) => (
        <group key={i} rotation={c.tilt as [number, number, number]}>
          <mesh ref={(m) => { rings.current[i] = m; }}>
            <torusGeometry args={[c.r, 0.005, 6, 160]} />
            <meshBasicMaterial color={c.color} transparent opacity={c.op} blending={AdditiveBlending} depthWrite={false} />
          </mesh>
          {/* A satellite riding each ring */}
          <group ref={(m) => { sats.current[i] = m as unknown as Mesh; }}>
            <mesh position={[c.r, 0, 0]}>
              <sphereGeometry args={[0.035, 12, 12]} />
              <meshBasicMaterial color={palette.stellar} />
            </mesh>
            <mesh position={[c.r, 0, 0]}>
              <sphereGeometry args={[0.1, 12, 12]} />
              <meshBasicMaterial color={c.color} transparent opacity={0.25} blending={AdditiveBlending} depthWrite={false} />
            </mesh>
          </group>
        </group>
      ))}
    </>
  );
}

function Stardust({ spin }: { spin: React.MutableRefObject<Spin> }) {
  const ref = useRef<Points>(null);
  const geo = useMemo(() => {
    const n = 420;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * TAU, r = 1.4 + Math.random() * 1.6;
      const s = Math.sqrt(1 - u * u);
      pos.set([Math.cos(a) * s * r, u * r * 0.8, Math.sin(a) * s * r], i * 3);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * (0.05 + spin.current.hover * 0.25 + Math.abs(spin.current.vel) * 0.02);
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.022} color={palette.ice} transparent opacity={0.7} sizeAttenuation blending={AdditiveBlending} depthWrite={false} />
    </points>
  );
}

function Halo({ spin }: { spin: React.MutableRefObject<Spin> }) {
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { uColor: { value: palette.electric }, uGlow: { value: 0 } },
        vertexShader: faceVert,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform float uGlow; varying vec2 vUv;
          void main() {
            float d = length(vUv - 0.5) * 2.0;
            float a = pow(max(1.0 - d, 0.0), 2.2) * (0.45 + uGlow * 0.35);
            gl_FragColor = vec4(uColor * a, a);
            #include <colorspace_fragment>
          }`,
        transparent: true, depthWrite: false, blending: AdditiveBlending,
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame(() => { mat.uniforms.uGlow.value = MathUtils.lerp(mat.uniforms.uGlow.value, spin.current.hover, 0.08); });
  return (
    <mesh position-z={-0.8} material={mat}>
      <planeGeometry args={[5, 5]} />
    </mesh>
  );
}

export default function IdentityEmblem({ reduced = false }: { reduced?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, "120px");
  // Intro: a fast entrance spin the first time the section becomes visible.
  const spin = useRef<Spin>({ angle: 0, vel: 0, dragging: false, hover: 0, kickAt: 0 });
  const [seen, setSeen] = useState(false);
  const drag = useRef({ x: 0, moved: 0, t: 0 });

  useEffect(() => {
    if (inView && !seen) { setSeen(true); if (!reduced) spin.current.vel = 22; }
  }, [inView, seen, reduced]);

  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    spin.current.dragging = true;
    drag.current = { x: e.clientX, moved: 0, t: performance.now() };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!spin.current.dragging) return;
    const now = performance.now();
    const dx = e.clientX - drag.current.x;
    const dt = Math.max((now - drag.current.t) / 1000, 1 / 120);
    spin.current.angle += dx * 0.012;
    spin.current.vel = MathUtils.clamp((dx * 0.012) / dt, -40, 40);
    drag.current = { x: e.clientX, moved: drag.current.moved + Math.abs(dx), t: now };
  };
  const onUp = () => {
    const s = spin.current;
    if (!s.dragging) return;
    s.dragging = false;
    if (drag.current.moved < 4) s.vel += 16; // a click is a spin
  };

  return (
    <div
      ref={wrap}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerEnter={() => { spin.current.hover = 1; }}
      onPointerLeave={() => { spin.current.hover = 0; onUp(); }}
      className="relative size-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
      role="img"
      aria-label="ESEN Ambassadors emblem in 3D. Drag or click to spin it."
    >
      <Canvas
        frameloop={!inView ? "never" : reduced ? "demand" : "always"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 6.6], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        flat
      >
        <Halo spin={spin} />
        <Stardust spin={spin} />
        <Orbits spin={spin} />
        <Emblem spin={spin} />
      </Canvas>
    </div>
  );
}
