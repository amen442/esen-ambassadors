import { AdditiveBlending, ShaderMaterial } from "three";
import { palette } from "./palette";

/** Atmospheric particles: slow orbital drift, inflow toward the portal, twinkle, size attenuation. */
export function createDustMaterial(pixelRatio: number) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uSize: { value: 26 },
      uFlow: { value: 0 },
      uOpacity: { value: 0 },
      uColorA: { value: palette.ice.clone() },
      uColorB: { value: palette.cyan.clone() },
    },
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uPixelRatio; uniform float uSize; uniform float uFlow;
      attribute float aSeed; attribute float aScale;
      varying float vSeed; varying float vFade;
      void main(){
        vec3 p = position;
        float r = length(p.xz);
        float ang = atan(p.z, p.x) + uTime * (0.018 + 0.05 / (r + 1.0)) * (aSeed > 0.5 ? 1.0 : -0.6);
        r = mix(r, r * 0.55, uFlow * aSeed);
        p.x = cos(ang) * r;
        p.z = sin(ang) * r;
        p.y += sin(uTime * 0.3 + aSeed * 40.0) * 0.25;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * aScale * uPixelRatio / -mv.z;
        vSeed = aSeed;
        vFade = smoothstep(40.0, 6.0, -mv.z) * smoothstep(0.4, 2.5, -mv.z);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uOpacity; uniform vec3 uColorA; uniform vec3 uColorB;
      varying float vSeed; varying float vFade;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        a *= a;
        float tw = 0.55 + 0.45 * sin(uTime * (1.0 + vSeed * 2.5) + vSeed * 60.0);
        vec3 col = mix(uColorA, uColorB, step(0.82, vSeed));
        gl_FragColor = vec4(col * 1.2, a * tw * vFade * uOpacity);
      }`,
  });
}
