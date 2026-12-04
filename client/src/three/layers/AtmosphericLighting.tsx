import { useEffect, useMemo, useRef } from "react";
import { Billboard } from "@react-three/drei";
import { AdditiveBlending, CylinderGeometry, DoubleSide, PlaneGeometry, ShaderMaterial, type Group, type Mesh, type PointLight } from "three";
import { createGlowMaterial } from "../materials/coreMaterial";
import { palette } from "../materials/palette";
import { env } from "../environment/envState";
import { useSceneFrame } from "../controllers/sceneTimer";
import { followScroll } from "./useLayer";

const BEAMS = [
  { x: -1.6, z: -3, tilt: 0.22, r: 2.4, ph: 0 },
  { x: 2.2, z: -5, tilt: -0.28, r: 3.2, ph: 2 },
  { x: 7.5, z: -10, tilt: -0.12, r: 2.0, ph: 4 },
  { x: -8, z: -12, tilt: 0.16, r: 2.6, ph: 6 },
];

function beamMaterial() {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, toneMapped: false,
    uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 }, uColor: { value: palette.ice.clone() }, uTint: { value: palette.cyan.clone() } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity, uTime; uniform vec3 uColor, uTint;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        float facing = pow(abs(dot(normalize(vN), normalize(vV))), 2.0);  // dense in the middle, soft edges
        float vertical = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
        float dust = 0.85 + 0.15 * sin(vUv.y * 40.0 - uTime * 0.6 + vUv.x * 12.0);
        gl_FragColor = vec4(mix(uTint, uColor, vUv.y) * dust, facing * vertical * 0.11 * uOpacity);
      }`,
  });
}

/** Light beams from above, deep glows and a soft cursor light: the "volumetric" atmosphere. */
export default function AtmosphericLighting() {
  const group = useRef<Group>(null);
  const beams = useRef<(Mesh | null)[]>([]);
  const glows = useRef<Group>(null);
  const cursor = useRef<PointLight>(null);

  const res = useMemo(
    () => ({
      cone: new CylinderGeometry(0.15, 1, 34, 40, 1, true).translate(0, -17, 0),
      beam: beamMaterial(),
      plane: new PlaneGeometry(1, 1),
      deep: createGlowMaterial(palette.electric, 2.6),
      soft: createGlowMaterial(palette.cyan, 3.2),
    }),
    [],
  );
  useEffect(() => () => Object.values(res).forEach((r) => r.dispose()), [res]);

  useSceneFrame((t) => {
    const wb = env.current.beams;
    const wg = env.current.glow;
    followScroll(group.current!, 0.8);
    res.beam.uniforms.uOpacity.value = wb;
    res.beam.uniforms.uTime.value = t;
    BEAMS.forEach((b, i) => {
      const m = beams.current[i];
      if (!m) return;
      m.visible = wb > 0.01;
      m.rotation.z = b.tilt + Math.sin(t * 0.07 + b.ph) * 0.05;
    });
    res.deep.uniforms.uOpacity.value = wg * 0.5;
    res.soft.uniforms.uOpacity.value = wg * 0.28;
    // Light follows the cursor, lagging behind: deep space responds to the visitor.
    glows.current!.position.x = env.mouse.sx * 3;
    glows.current!.position.y = env.mouse.sy * 2;
    cursor.current!.position.copy(env.mouseWorld).setZ(-3);
    cursor.current!.position.y -= group.current!.position.y;
    cursor.current!.intensity = env.mouse.active && !env.reduced ? 7 : 0;
  });

  return (
    <group ref={group}>
      {BEAMS.map((b, i) => (
        <mesh key={i} ref={(el) => void (beams.current[i] = el)} geometry={res.cone} material={res.beam} position={[b.x, 14, b.z]} scale={[b.r, 1, b.r]} />
      ))}
      <group ref={glows}>
        <Billboard position={[-9, 3, -30]}><mesh geometry={res.plane} material={res.deep} scale={42} /></Billboard>
        <Billboard position={[11, -6, -26]}><mesh geometry={res.plane} material={res.soft} scale={30} /></Billboard>
      </group>
      <pointLight ref={cursor} color={palette.cyan} distance={12} decay={1.4} intensity={0} />
    </group>
  );
}
