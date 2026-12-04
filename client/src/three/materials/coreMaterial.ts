import { AdditiveBlending, ShaderMaterial } from "three";
import { palette } from "./palette";
import { simplex3 } from "./noise.glsl";

/** Energy core: noise-driven plasma with a fresnel rim. Values > 1 feed the bloom pass. */
export function createCoreMaterial() {
  return new ShaderMaterial({
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uColorDeep: { value: palette.electric.clone() },
      uColorHot: { value: palette.cyan.clone() },
      uColorWhite: { value: palette.stellar.clone() },
    },
    vertexShader: /* glsl */ `
      ${simplex3}
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vPos;
      void main(){
        vec3 p = position;
        float n = snoise(normalize(position) * 1.4 + uTime * 0.25);
        p += normal * n * 0.012;
        vPos = position;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vView = normalize(-mv.xyz);
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      ${simplex3}
      uniform float uTime;
      uniform float uIntensity;
      uniform vec3 uColorDeep;
      uniform vec3 uColorHot;
      uniform vec3 uColorWhite;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vPos;
      void main(){
        float fres = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.2);
        vec3 q = normalize(vPos) * 1.6;
        float n1 = snoise(q + vec3(0.0, uTime * 0.25, 0.0));
        float n2 = snoise(q * 2.3 - vec3(uTime * 0.4, 0.0, uTime * 0.2));
        float plasma = smoothstep(-0.3, 0.9, n1 * 0.65 + n2 * 0.35);
        vec3 col = mix(uColorDeep, uColorHot, plasma);
        float center = pow(max(dot(vNormal, vView), 0.0), 3.0);
        col = mix(col, uColorWhite, center * 0.55);
        col += uColorHot * fres * 1.4;
        gl_FragColor = vec4(col * uIntensity, 1.0);
      }`,
  });
}

/** Camera-facing radial glow. Cheap stand-in for bloom on mobile, adds atmosphere on desktop. */
export function createGlowMaterial(color = palette.cyan, falloff = 2.4) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uColor: { value: color.clone() },
      uOpacity: { value: 1 },
      uFalloff: { value: falloff },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uOpacity; uniform float uFalloff;
      varying vec2 vUv;
      void main(){
        float d = length(vUv - 0.5) * 2.0;
        float a = pow(clamp(1.0 - d, 0.0, 1.0), uFalloff);
        gl_FragColor = vec4(uColor * a * uOpacity, a * uOpacity);
      }`,
  });
}

/** Expanding energy wave emitted by the core. uProgress 0 → 1 per pulse. */
export function createShockwaveMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uProgress: { value: 0 },
      uColor: { value: palette.cyan.clone() },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uProgress; uniform vec3 uColor;
      varying vec2 vUv;
      void main(){
        float d = length(vUv - 0.5) * 2.0;
        float r = mix(0.12, 1.0, uProgress);
        float band = smoothstep(0.06, 0.0, abs(d - r)) ;
        float trail = smoothstep(r, r - 0.25, d) * step(d, r) * 0.12;
        float fade = (1.0 - uProgress) * smoothstep(0.0, 0.08, uProgress);
        float a = (band + trail) * fade;
        gl_FragColor = vec4(uColor * a * 1.6, a);
      }`,
  });
}
