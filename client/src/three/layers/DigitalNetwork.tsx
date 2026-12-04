import { useEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, BufferGeometry, DynamicDrawUsage, ShaderMaterial, type Group, type LineSegments } from "three";
import { seeded } from "../objects/geometry";
import { palette } from "../materials/palette";
import { env } from "../environment/envState";
import type { DeviceTier } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";
import { followScroll } from "./useLayer";

const NODES: Record<DeviceTier, number> = { low: 38, mid: 70, high: 104 };
const LINK = 4.2; // max link distance
const MAX_SEGMENTS = 1200;
const FOLLOW = 0.85;

/**
 * Restrained constellation of moving nodes. Links appear/disappear with distance, pulses of light
 * travel along them, nodes drift away from the cursor. CPU computes links (N² on ~100 nodes),
 * the GPU draws everything in two calls.
 */
export default function DigitalNetwork({ tier }: { tier: DeviceTier }) {
  const group = useRef<Group>(null);
  const lines = useRef<LineSegments>(null);
  const dpr = useThree((s) => s.viewport.dpr);
  const n = NODES[tier];

  const res = useMemo(() => {
    const rnd = seeded(77);
    const base = new Float32Array(n * 3);
    const phase = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      base[i * 3] = (rnd() - 0.5) * 34;
      base[i * 3 + 1] = (rnd() - 0.5) * 18;
      base[i * 3 + 2] = -3 - rnd() * 12;
      phase[i] = rnd() * 100;
    }
    const nodePos = new Float32Array(n * 3);
    const nodeGeo = new BufferGeometry();
    nodeGeo.setAttribute("position", new BufferAttribute(nodePos, 3).setUsage(DynamicDrawUsage));
    nodeGeo.setAttribute("aPhase", new BufferAttribute(phase, 1));

    const linePos = new Float32Array(MAX_SEGMENTS * 6);
    const lineAlpha = new Float32Array(MAX_SEGMENTS * 2);
    const lineT = new Float32Array(MAX_SEGMENTS * 2);
    const linePhase = new Float32Array(MAX_SEGMENTS * 2);
    for (let i = 0; i < MAX_SEGMENTS; i++) {
      lineT[i * 2] = 0;
      lineT[i * 2 + 1] = 1;
    }
    const lineGeo = new BufferGeometry();
    lineGeo.setAttribute("position", new BufferAttribute(linePos, 3).setUsage(DynamicDrawUsage));
    lineGeo.setAttribute("aAlpha", new BufferAttribute(lineAlpha, 1).setUsage(DynamicDrawUsage));
    lineGeo.setAttribute("aT", new BufferAttribute(lineT, 1));
    lineGeo.setAttribute("aPhase", new BufferAttribute(linePhase, 1).setUsage(DynamicDrawUsage));

    const common = { transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false };
    const lineMat = new ShaderMaterial({
      ...common,
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uA: { value: palette.electric.clone() }, uB: { value: palette.cyan.clone() } },
      vertexShader: /* glsl */ `
        attribute float aAlpha, aT, aPhase;
        varying float vAlpha, vT, vPhase;
        void main() { vAlpha = aAlpha; vT = aT; vPhase = aPhase; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uOpacity; uniform vec3 uA, uB;
        varying float vAlpha, vT, vPhase;
        void main() {
          float head = fract(uTime * 0.22 + vPhase);
          float pulse = smoothstep(0.09, 0.0, abs(head - vT)) * step(0.55, fract(vPhase * 3.7));
          vec3 col = mix(uA, uB, pulse);
          gl_FragColor = vec4(col * (1.6 + pulse * 2.0), vAlpha * uOpacity * (0.8 + pulse * 1.5));
        }`,
    });
    const nodeMat = new ShaderMaterial({
      ...common,
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uPixelRatio: { value: dpr }, uColor: { value: palette.ice.clone() }, uHot: { value: palette.cyan.clone() } },
      vertexShader: /* glsl */ `
        uniform float uTime, uPixelRatio; attribute float aPhase; varying float vPulse;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vPulse = pow(0.5 + 0.5 * sin(uTime * 1.3 + aPhase), 6.0);
          gl_PointSize = (120.0 + vPulse * 110.0) * uPixelRatio / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uOpacity; uniform vec3 uColor, uHot; varying float vPulse;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float core = smoothstep(0.32, 0.05, d);
          float halo = smoothstep(0.5, 0.0, d) * 0.25;
          gl_FragColor = vec4(mix(uColor, uHot, vPulse) * 1.4, (core + halo * (0.4 + vPulse)) * uOpacity);
        }`,
    });
    return { base, phase, nodePos, nodeGeo, nodeMat, linePos, lineAlpha, linePhase, lineGeo, lineMat };
  }, [n, dpr]);

  useEffect(() => () => {
    res.nodeGeo.dispose();
    res.lineGeo.dispose();
    res.nodeMat.dispose();
    res.lineMat.dispose();
  }, [res]);

  useSceneFrame((t) => {
    const w = env.current.network;
    const g = group.current!;
    g.visible = w > 0.01;
    followScroll(g, FOLLOW);
    res.nodeMat.uniforms.uTime.value = t;
    res.lineMat.uniforms.uTime.value = t;
    res.nodeMat.uniforms.uOpacity.value = w;
    res.lineMat.uniforms.uOpacity.value = w;
    if (!g.visible) return;

    // Cursor in this group's local space (the group follows the scroll).
    const mx = env.mouseWorld.x;
    const my = env.mouseWorld.y - g.position.y;
    const repel = env.mouse.active && !env.reduced ? 1 : 0;

    const { base, phase, nodePos } = res;
    for (let i = 0; i < n; i++) {
      const p = phase[i];
      let x = base[i * 3] + Math.sin(t * 0.11 + p) * 1.2;
      let y = base[i * 3 + 1] + Math.cos(t * 0.09 + p * 1.3) * 0.9;
      const z = base[i * 3 + 2] + Math.sin(t * 0.07 + p * 0.7) * 0.8;
      const dx = x - mx;
      const dy = y - my;
      const d2 = dx * dx + dy * dy;
      if (repel && d2 < 16) {
        const f = (1 - d2 / 16) * 1.6;
        const d = Math.sqrt(d2) || 1;
        x += (dx / d) * f;
        y += (dy / d) * f;
      }
      nodePos[i * 3] = x;
      nodePos[i * 3 + 1] = y;
      nodePos[i * 3 + 2] = z;
    }
    res.nodeGeo.attributes.position.needsUpdate = true;

    let s = 0;
    const lp = res.linePos;
    for (let i = 0; i < n && s < MAX_SEGMENTS; i++) {
      for (let j = i + 1; j < n && s < MAX_SEGMENTS; j++) {
        const dx = nodePos[i * 3] - nodePos[j * 3];
        const dy = nodePos[i * 3 + 1] - nodePos[j * 3 + 1];
        const dz = nodePos[i * 3 + 2] - nodePos[j * 3 + 2];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d > LINK) continue;
        const a = Math.pow(1 - d / LINK, 1.5);
        lp.set([nodePos[i * 3], nodePos[i * 3 + 1], nodePos[i * 3 + 2], nodePos[j * 3], nodePos[j * 3 + 1], nodePos[j * 3 + 2]], s * 6);
        res.lineAlpha[s * 2] = a;
        res.lineAlpha[s * 2 + 1] = a;
        const ph = (phase[i] * 0.37 + phase[j] * 0.11) % 1;
        res.linePhase[s * 2] = ph;
        res.linePhase[s * 2 + 1] = ph;
        s++;
      }
    }
    const attrs = res.lineGeo.attributes;
    attrs.position.needsUpdate = true;
    attrs.aAlpha.needsUpdate = true;
    attrs.aPhase.needsUpdate = true;
    res.lineGeo.setDrawRange(0, s * 2);
    lines.current!.visible = s > 0;
  });

  return (
    <group ref={group}>
      <lineSegments ref={lines} geometry={res.lineGeo} material={res.lineMat} frustumCulled={false} />
      <points geometry={res.nodeGeo} material={res.nodeMat} frustumCulled={false} />
    </group>
  );
}
