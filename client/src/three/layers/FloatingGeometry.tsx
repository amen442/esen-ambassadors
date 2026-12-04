import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending, BoxGeometry, DoubleSide, ExtrudeGeometry, IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D,
  PlaneGeometry, ShaderMaterial, Shape, type BufferGeometry, type Group,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { seeded } from "../objects/geometry";
import { palette } from "../materials/palette";
import { debugFlags, env } from "../environment/envState";
import type { DeviceTier } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";
import { followScroll } from "./useLayer";

type Item = { x: number; y: number; z: number; s: [number, number, number]; rx: number; ry: number; rz: number; spin: number; bob: number; ph: number };
const dummy = new Object3D();

/** Instances spread in a tall column, kept to the periphery so the reading column stays clear. */
function scatter(count: number, seed: number, scale: () => [number, number, number]): Item[] {
  const rnd = seeded(seed);
  return Array.from({ length: count }, () => {
    const side = rnd() > 0.5 ? 1 : -1;
    return {
      x: side * (7 + rnd() * 14), y: 10 - rnd() * 56, z: -24 + rnd() * 16,
      s: scale(), rx: rnd() * 6.28, ry: rnd() * 6.28, rz: rnd() * 6.28,
      spin: (0.03 + rnd() * 0.08) * (rnd() > 0.5 ? 1 : -1), bob: 0.2 + rnd() * 0.5, ph: rnd() * 10,
    };
  });
}

function lShape() {
  const s = new Shape();
  s.moveTo(0, 0); s.lineTo(1.6, 0); s.lineTo(1.6, 0.18); s.lineTo(0.18, 0.18); s.lineTo(0.18, 1.2); s.lineTo(0, 1.2); s.lineTo(0, 0);
  const g = new ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: false });
  g.center();
  return g;
}

function frameGeometry() {
  const t = 0.035;
  const bars: BufferGeometry[] = [
    new BoxGeometry(1.6, t, t).translate(0, 0.5, 0), new BoxGeometry(1.6, t, t).translate(0, -0.5, 0),
    new BoxGeometry(t, 1, t).translate(0.8, 0, 0), new BoxGeometry(t, 1, t).translate(-0.8, 0, 0),
  ];
  const g = mergeGeometries(bars)!;
  bars.forEach((b) => b.dispose());
  return g;
}

function glassMaterial() {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, toneMapped: false,
    uniforms: { uOpacity: { value: 0 }, uColor: { value: palette.ice.clone() }, uEdge: { value: palette.cyan.clone() } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix * instanceMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; uniform vec3 uColor, uEdge; varying vec3 vN; varying vec3 vV;
      void main() {
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.5);
        gl_FragColor = vec4(mix(uColor, uEdge, f) * (0.15 + f * 1.4), (0.04 + f * 0.6) * uOpacity);
      }`,
  });
}

function panelMaterial() {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, toneMapped: false,
    uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 }, uA: { value: palette.electric.clone() }, uB: { value: palette.cyan.clone() } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying float vId;
      void main() { vUv = uv; vId = float(gl_InstanceID); gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity, uTime; uniform vec3 uA, uB; varying vec2 vUv; varying float vId;
      void main() {
        vec2 c = vUv - vec2(0.3 + 0.4 * fract(vId * 0.37), 0.5);
        float glow = exp(-dot(c, c) * 9.0);
        float scan = 0.85 + 0.15 * sin(vUv.y * 120.0 + uTime * 2.0);
        float sweep = smoothstep(0.08, 0.0, abs(fract(uTime * 0.08 + vId * 0.21) - vUv.x)) * 0.5;
        vec3 col = mix(uA, uB, glow);
        gl_FragColor = vec4(col * scan, (glow * 0.35 + 0.05 + sweep * 0.3) * uOpacity);
      }`,
  });
}

/** Architectural fragments (metal), glass volumes and floating visual frames, all instanced. */
export default function FloatingGeometry({ tier }: { tier: DeviceTier }) {
  const k = tier === "low" ? 0.45 : tier === "mid" ? 0.7 : 1;
  const group = useRef<Group>(null);
  const beams = useRef<InstancedMesh>(null);
  const ls = useRef<InstancedMesh>(null);
  const glass = useRef<InstancedMesh>(null);
  const frames = useRef<InstancedMesh>(null);
  const panels = useRef<InstancedMesh>(null);

  const res = useMemo(() => {
    const rnd = seeded(5);
    return {
      beamItems: scatter(Math.round(34 * k), 31, () => (rnd() > 0.5 ? [0.12, 1.5 + rnd() * 3, 0.12] : [1 + rnd() * 1.8, 0.7 + rnd(), 0.06])),
      lItems: scatter(Math.round(14 * k), 47, () => { const s = 0.6 + rnd() * 1.1; return [s, s, s]; }),
      glassItems: scatter(Math.round(16 * k), 59, () => { const s = 0.5 + rnd() * 1.4; return [s, s, s]; }),
      frameItems: scatter(Math.round(14 * k), 83, () => { const s = 2 + rnd() * 2.4; return [s, s * (0.6 + rnd() * 0.4), s]; }),
      box: new BoxGeometry(1, 1, 1),
      l: lShape(),
      ico: new IcosahedronGeometry(1, 0),
      frame: frameGeometry(),
      plane: new PlaneGeometry(1.55, 0.95),
      metal: new MeshStandardMaterial({ color: "#8ea3c4", metalness: 1, roughness: 0.28, envMapIntensity: 1.3, transparent: true }),
      dark: new MeshStandardMaterial({ color: "#1d2840", metalness: 0.9, roughness: 0.35, envMapIntensity: 1.1, transparent: true }),
      frameMat: new MeshStandardMaterial({ color: "#c9d8ee", metalness: 1, roughness: 0.2, emissive: palette.cyan, emissiveIntensity: 0.25, transparent: true }),
      glassMat: glassMaterial(),
      panelMat: panelMaterial(),
    };
  }, [k]);

  useEffect(() => () => {
    [res.box, res.l, res.ico, res.frame, res.plane, res.metal, res.dark, res.frameMat, res.glassMat, res.panelMat].forEach((r) => r.dispose());
  }, [res]);

  useSceneFrame((t) => {
    const wg = env.current.geometry;
    const wf = env.current.frames;
    const g = group.current!;
    followScroll(g, 0.55);
    g.visible = wg > 0.01 || wf > 0.01;
    if (!g.visible) return;

    const place = (mesh: InstancedMesh, items: Item[], w: number, extraZ = 0) => {
      mesh.visible = w > 0.01;
      if (!mesh.visible) return;
      items.forEach((it, i) => {
        dummy.position.set(it.x * (1.25 - 0.25 * w), it.y + Math.sin(t * 0.3 + it.ph) * it.bob, it.z + extraZ);
        dummy.rotation.set(it.rx + t * it.spin, it.ry + t * it.spin * 0.7, it.rz);
        dummy.scale.set(it.s[0] * w * 0.8, it.s[1] * w * 0.8, it.s[2] * w * 0.8);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    place(beams.current!, res.beamItems, wg);
    place(ls.current!, res.lItems, wg);
    place(glass.current!, res.glassItems, Math.max(wg, wf * 0.4));
    // Frames face the viewer more than the fragments do: calmer rotation.
    frames.current!.visible = panels.current!.visible = wf > 0.01;
    if (wf > 0.01) {
      res.frameItems.forEach((it, i) => {
        dummy.position.set(it.x * 0.9, it.y + Math.sin(t * 0.25 + it.ph) * it.bob, it.z * 0.8 - 4);
        dummy.rotation.set(Math.sin(t * 0.1 + it.ph) * 0.15, (it.x > 0 ? -0.5 : 0.5) + Math.sin(t * 0.08 + it.ph) * 0.2, 0);
        dummy.scale.set(it.s[0] * wf, it.s[1] * wf, it.s[0] * wf);
        dummy.updateMatrix();
        frames.current!.setMatrixAt(i, dummy.matrix);
        panels.current!.setMatrixAt(i, dummy.matrix);
      });
      frames.current!.instanceMatrix.needsUpdate = true;
      panels.current!.instanceMatrix.needsUpdate = true;
    }
    // dev diagnostics: ?off=g-metal,g-glass,g-frames,g-panels
    if (debugFlags.off.size) {
      if (debugFlags.off.has("g-metal")) beams.current!.visible = ls.current!.visible = false;
      if (debugFlags.off.has("g-glass")) glass.current!.visible = false;
      if (debugFlags.off.has("g-frames")) frames.current!.visible = false;
      if (debugFlags.off.has("g-panels")) panels.current!.visible = false;
    }
    res.metal.opacity = res.dark.opacity = Math.min(1, wg * 1.5);
    res.frameMat.opacity = Math.min(1, wf * 1.5);
    res.glassMat.uniforms.uOpacity.value = Math.max(wg, wf * 0.4);
    res.panelMat.uniforms.uOpacity.value = wf;
    res.panelMat.uniforms.uTime.value = t;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={beams} args={[res.box, res.metal, res.beamItems.length]} frustumCulled={false} />
      <instancedMesh ref={ls} args={[res.l, res.dark, res.lItems.length]} frustumCulled={false} />
      <instancedMesh ref={glass} args={[res.ico, res.glassMat, res.glassItems.length]} frustumCulled={false} />
      <instancedMesh ref={frames} args={[res.frame, res.frameMat, res.frameItems.length]} frustumCulled={false} />
      <instancedMesh ref={panels} args={[res.plane, res.panelMat, res.frameItems.length]} frustumCulled={false} />
    </group>
  );
}
