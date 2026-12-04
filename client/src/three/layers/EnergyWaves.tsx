import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, ShaderMaterial, type Group } from "three";
import { palette } from "../materials/palette";
import { env } from "../environment/envState";
import type { DeviceTier } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";
import { followScroll } from "./useLayer";

const SEGMENTS = 220;

/**
 * Flowing ribbons of light. All ribbons live in ONE geometry (one draw call); the vertex shader
 * bends, twists and tapers each ribbon from its index. Additive, soft edges, bright filament core.
 */
export default function EnergyWaves({ tier }: { tier: DeviceTier }) {
  const group = useRef<Group>(null);
  const ribbons = tier === "low" ? 4 : 7;

  const res = useMemo(() => {
    const verts = ribbons * (SEGMENTS + 1) * 2;
    const u = new Float32Array(verts);
    const side = new Float32Array(verts);
    const rib = new Float32Array(verts);
    const pos = new Float32Array(verts * 3); // computed in the shader; kept for bounding purposes
    const index: number[] = [];
    let v = 0;
    for (let r = 0; r < ribbons; r++) {
      const start = v;
      for (let s = 0; s <= SEGMENTS; s++) {
        for (const sd of [-1, 1]) {
          u[v] = s / SEGMENTS;
          side[v] = sd;
          rib[v] = r;
          v++;
        }
      }
      for (let s = 0; s < SEGMENTS; s++) {
        const a = start + s * 2;
        index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    geo.setAttribute("aU", new BufferAttribute(u, 1));
    geo.setAttribute("aSide", new BufferAttribute(side, 1));
    geo.setAttribute("aRibbon", new BufferAttribute(rib, 1));
    geo.setIndex(index);

    const mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
      toneMapped: false,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uCount: { value: ribbons },
        uMouse: { value: [0, 0] },
        uElectric: { value: palette.electric.clone() },
        uCyan: { value: palette.cyan.clone() },
        uIce: { value: palette.ice.clone() },
      },
      vertexShader: /* glsl */ `
        uniform float uTime, uCount;
        uniform vec2 uMouse;
        attribute float aU, aSide, aRibbon;
        varying float vU, vSide, vTwist, vR;
        float h(float n) { return fract(sin(n * 91.345) * 43758.5453); }
        void main() {
          float r = aRibbon;
          float ph = h(r) * 6.2831;
          float x = (aU - 0.5) * 52.0;
          float amp = 0.7 + h(r + 1.0) * 1.5;
          float y = (r - uCount * 0.5) * 0.85 - 0.6;
          y += sin(x * 0.12 + uTime * 0.32 + ph) * amp + sin(x * 0.29 - uTime * 0.21 + ph * 2.0) * amp * 0.35;
          y += uMouse.y * 0.8 * exp(-pow((x / 26.0) - uMouse.x, 2.0) * 3.0);
          float z = -7.0 - r * 0.9 + sin(x * 0.08 + uTime * 0.18 + ph) * 2.2;
          float thick = (0.04 + h(r + 2.0) * 0.32) * (0.25 + 0.75 * sin(aU * 3.14159));
          float tw = x * 0.07 + uTime * 0.28 + ph;
          y += aSide * thick * cos(tw);
          z += aSide * thick * sin(tw) * 2.5;
          vU = aU; vSide = aSide; vTwist = abs(cos(tw)); vR = h(r + 3.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, z, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uOpacity;
        uniform vec3 uElectric, uCyan, uIce;
        varying float vU, vSide, vTwist, vR;
        void main() {
          float edge = 1.0 - abs(vSide);
          float soft = pow(edge, 1.6);
          float core = smoothstep(0.82, 1.0, edge);
          float ends = smoothstep(0.0, 0.18, vU) * smoothstep(1.0, 0.82, vU);
          float flow = 0.5 + 0.5 * sin(vU * 18.0 - uTime * (0.6 + vR) + vR * 10.0);
          vec3 col = mix(uElectric, uCyan, clamp(vU * 0.6 + flow * 0.5, 0.0, 1.0));
          col = mix(col, uIce, core * 0.6);
          float a = (soft * 0.22 + core * 0.5) * (0.35 + 0.65 * vTwist) * ends * (0.6 + 0.4 * flow) * uOpacity;
          gl_FragColor = vec4(col * 1.3, a);
        }`,
    });
    return { geo, mat };
  }, [ribbons]);

  useEffect(() => () => {
    res.geo.dispose();
    res.mat.dispose();
  }, [res]);

  useSceneFrame((t) => {
    const w = env.current.waves;
    res.mat.uniforms.uTime.value = t;
    res.mat.uniforms.uOpacity.value = w;
    res.mat.uniforms.uMouse.value[0] = env.mouse.sx;
    res.mat.uniforms.uMouse.value[1] = env.mouse.sy;
    group.current!.visible = w > 0.01;
    followScroll(group.current!, 0.92);
  });

  return (
    <group ref={group}>
      <mesh geometry={res.geo} material={res.mat} frustumCulled={false} />
    </group>
  );
}
