import { useEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, BufferGeometry, ShaderMaterial, type Points } from "three";
import { seeded } from "../objects/geometry";
import { palette } from "../materials/palette";
import { env } from "../environment/envState";
import type { DeviceTier } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";

const COUNTS: Record<DeviceTier, number> = { low: 1800, mid: 4200, high: 7200 };

/**
 * Thousands of particles in three depth layers (bright near dust, mid field, far haze).
 * Organic drift, twinkle, depth fade, and a soft repulsion around the cursor, all on the GPU.
 */
export default function ParticleUniverse({ tier }: { tier: DeviceTier }) {
  const points = useRef<Points>(null);
  const dpr = useThree((s) => s.viewport.dpr);
  const size = useThree((s) => s.size);
  const count = COUNTS[tier];

  const res = useMemo(() => {
    const rnd = seeded(2026);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const scale = new Float32Array(count);
    const layer = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const l = rnd() < 0.12 ? 0 : rnd() < 0.55 ? 1 : 2;
      const zRange = l === 0 ? [-4, 7] : l === 1 ? [-16, -2] : [-40, -14];
      pos[i * 3] = (rnd() - 0.5) * (l === 2 ? 90 : 44);
      pos[i * 3 + 1] = 16 - rnd() * 70; // tall column: the page descends through it
      pos[i * 3 + 2] = zRange[0] + rnd() * (zRange[1] - zRange[0]);
      seed[i] = rnd();
      scale[i] = 0.4 + Math.pow(rnd(), 4) * 2.4;
      layer[i] = l;
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new BufferAttribute(seed, 1));
    geo.setAttribute("aScale", new BufferAttribute(scale, 1));
    geo.setAttribute("aLayer", new BufferAttribute(layer, 1));

    const mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      toneMapped: false,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uSize: { value: 30 },
        uOpacity: { value: 0 },
        uMouse: { value: [0, 0] },
        uAspect: { value: 1 },
        uMouseStrength: { value: 0 },
        uIce: { value: palette.ice.clone() },
        uCyan: { value: palette.cyan.clone() },
        uElectric: { value: palette.electric.clone() },
      },
      vertexShader: /* glsl */ `
        uniform float uTime, uPixelRatio, uSize, uOpacity, uAspect, uMouseStrength;
        uniform vec2 uMouse;
        uniform vec3 uIce, uCyan, uElectric;
        attribute float aSeed, aScale, aLayer;
        varying float vAlpha;
        varying vec3 vColor;
        void main() {
          vec3 p = position;
          float t = uTime * (0.04 + aSeed * 0.07);
          p.x += sin(t + aSeed * 31.0) * (0.5 + aLayer * 0.3);
          p.y += cos(t * 0.8 + aSeed * 17.0) * 0.45;
          p.z += sin(t * 0.6 + aSeed * 11.0) * 0.4;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vec4 clip = projectionMatrix * mv;
          vec2 d = clip.xy / clip.w - uMouse;
          d.x *= uAspect;
          float f = exp(-dot(d, d) * 14.0) * uMouseStrength * (aLayer < 1.5 ? 1.0 : 0.3);
          mv.xy += normalize(d + 1e-5) * f * (-mv.z) * 0.07;
          gl_Position = projectionMatrix * mv;
          float layerSize = aLayer < 0.5 ? 1.7 : (aLayer < 1.5 ? 1.0 : 0.75);
          gl_PointSize = uSize * aScale * layerSize * uPixelRatio / -mv.z;
          float depthFade = smoothstep(70.0, 10.0, -mv.z) * smoothstep(0.6, 3.5, -mv.z);
          float tw = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed * 2.2) + aSeed * 57.0);
          float layerAlpha = aLayer < 0.5 ? 0.9 : (aLayer < 1.5 ? 0.75 : 0.5);
          vAlpha = (depthFade * tw * layerAlpha + f * 0.8) * uOpacity;
          vec3 accent = fract(aSeed * 7.31) > 0.5 ? uCyan : uElectric;
          vColor = aSeed > 0.62 ? accent : uIce;
        }`,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float core = smoothstep(0.5, 0.0, d);
          float a = core * core;
          gl_FragColor = vec4(vColor * (0.9 + core * 0.8), a * vAlpha);
        }`,
    });
    return { geo, mat };
  }, [count, dpr]);

  useEffect(() => () => {
    res.geo.dispose();
    res.mat.dispose();
  }, [res]);

  useSceneFrame((t) => {
    const u = res.mat.uniforms;
    const w = env.current.particles;
    u.uTime.value = t;
    u.uOpacity.value = w;
    u.uMouse.value[0] = env.mouse.sx;
    u.uMouse.value[1] = env.mouse.sy;
    u.uAspect.value = size.width / size.height;
    u.uMouseStrength.value = env.mouse.active && !env.reduced ? 1 : 0;
    points.current!.visible = w > 0.01;
  });

  return <points ref={points} geometry={res.geo} material={res.mat} frustumCulled={false} />;
}
