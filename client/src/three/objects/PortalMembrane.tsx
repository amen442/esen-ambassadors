import { useEffect, useMemo } from "react";
import { AdditiveBlending, CircleGeometry, ShaderMaterial } from "three";
import { palette } from "../materials/palette";
import { simplex3 } from "../materials/noise.glsl";
import { ease, portalState, range } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";

/** The event horizon: a swirling, translucent energy surface stretched inside the gate. */
export default function PortalMembrane() {
  const res = useMemo(() => {
    const geo = new CircleGeometry(2.92, 96);
    const mat = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false,
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uA: { value: palette.electric.clone() }, uB: { value: palette.cyan.clone() } },
      vertexShader: /* glsl */ `varying vec2 vP; void main() { vP = position.xy / 2.92; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        ${simplex3}
        uniform float uTime, uOpacity; uniform vec3 uA, uB; varying vec2 vP;
        void main() {
          float r = length(vP);
          float a = atan(vP.y, vP.x);
          float swirl = snoise(vec3(cos(a + r * 3.0 - uTime * 0.25) * r * 2.0, sin(a + r * 3.0 - uTime * 0.25) * r * 2.0, uTime * 0.12));
          float rings = 0.5 + 0.5 * sin(r * 34.0 - uTime * 1.6);
          float rim = smoothstep(0.75, 1.0, r) * smoothstep(1.0, 0.96, r);
          float body = smoothstep(1.0, 0.2, r) * (0.35 + 0.65 * smoothstep(-0.2, 0.8, swirl));
          vec3 col = mix(uA, uB, smoothstep(0.0, 1.0, swirl * 0.5 + 0.5));
          float alpha = (body * 0.22 + rings * 0.035 * smoothstep(1.0, 0.3, r) + rim * 0.5) * uOpacity;
          gl_FragColor = vec4(col * 1.4, alpha);
        }`,
    });
    return { geo, mat };
  }, []);
  useEffect(() => () => {
    res.geo.dispose();
    res.mat.dispose();
  }, [res]);

  useSceneFrame((t) => {
    res.mat.uniforms.uTime.value = t;
    const on = ease.outCubic(range(portalState.intro, 0.4, 1));
    res.mat.uniforms.uOpacity.value = on * (1 + portalState.charge * 0.8 + range(portalState.scroll, 0.1, 0.7) * 0.6);
  });

  return <mesh geometry={res.geo} material={res.mat} position-z={-0.2} />;
}
