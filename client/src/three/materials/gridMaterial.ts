import { ShaderMaterial } from "three";
import { palette } from "./palette";

/** Architectural floor: anti-aliased grid lines, radial fade and a reflected pool of light under the portal. */
export function createGridMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uLine: { value: palette.ice.clone() },
      uGlow: { value: palette.cyan.clone() },
      uDeep: { value: palette.electric.clone() },
      uEnergy: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vWorld;
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorld = w.xz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uLine; uniform vec3 uGlow; uniform vec3 uDeep; uniform float uEnergy;
      varying vec2 vWorld;
      float grid(vec2 p, float size){
        vec2 g = abs(fract(p / size - 0.5) - 0.5) / fwidth(p / size);
        return 1.0 - min(min(g.x, g.y), 1.0);
      }
      void main(){
        float dist = length(vWorld);
        float fade = smoothstep(26.0, 3.0, dist);
        float minor = grid(vWorld, 1.0) * 0.07;
        float major = grid(vWorld, 4.0) * 0.16;
        // concentric rings radiating from the portal axis
        float wave = smoothstep(0.08, 0.0, abs(fract(dist * 0.12 - uTime * 0.08) - 0.5) * 2.0 - 0.96);
        vec3 col = uLine * (minor + major) * fade;
        col += uGlow * wave * 0.18 * fade * uEnergy;
        float pool = exp(-dist * dist * 0.06);
        col += mix(uDeep, uGlow, pool) * pool * 0.35 * uEnergy;
        float a = clamp((minor + major) * fade + pool * 0.5 + wave * 0.12 * fade, 0.0, 1.0);
        gl_FragColor = vec4(col, a);
      }`,
  });
}
