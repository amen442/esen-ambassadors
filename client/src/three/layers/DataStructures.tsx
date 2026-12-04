import { useEffect, useMemo, useRef } from "react";
import { BoxGeometry, InstancedMesh, Object3D, ShaderMaterial, type Group } from "three";
import { palette } from "../materials/palette";
import { env } from "../environment/envState";
import type { DeviceTier } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";
import { followScroll } from "./useLayer";

const dummy = new Object3D();

/** A field of luminous columns whose heights travel in waves: an abstract, data-inspired landscape (Impact). */
export default function DataStructures({ tier }: { tier: DeviceTier }) {
  const cols = tier === "low" ? 14 : 22;
  const rows = tier === "low" ? 7 : 11;
  const group = useRef<Group>(null);
  const mesh = useRef<InstancedMesh>(null);

  const res = useMemo(() => {
    const geo = new BoxGeometry(0.32, 1, 0.32).translate(0, 0.5, 0);
    const mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      uniforms: { uOpacity: { value: 0 }, uLow: { value: palette.navy.clone() }, uMid: { value: palette.electric.clone() }, uHigh: { value: palette.cyan.clone() } },
      vertexShader: /* glsl */ `
        varying float vY; varying float vH; varying float vDepth;
        void main() {
          vY = position.y;
          vH = instanceMatrix[1][1];
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vec4 mv = viewMatrix * wp;
          vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uOpacity; uniform vec3 uLow, uMid, uHigh;
        varying float vY; varying float vH; varying float vDepth;
        void main() {
          float top = smoothstep(0.9, 1.0, vY);
          vec3 col = mix(uLow, uMid, vY);
          col = mix(col, uHigh, top * smoothstep(1.0, 4.0, vH));
          float fade = smoothstep(55.0, 18.0, vDepth);
          gl_FragColor = vec4(col * (0.6 + top * 1.6), (0.25 + vY * 0.35 + top * 0.6) * fade * uOpacity);
        }`,
    });
    return { geo, mat };
  }, []);

  useEffect(() => () => {
    res.geo.dispose();
    res.mat.dispose();
  }, [res]);

  useSceneFrame((t) => {
    const w = env.current.data;
    const g = group.current!;
    g.visible = w > 0.01;
    followScroll(g, 0.9);
    res.mat.uniforms.uOpacity.value = w * 0.6;
    if (!g.visible) return;
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - cols / 2) * 1.15;
        const z = -17 - r * 1.4;
        const wave = Math.sin(c * 0.45 + t * 0.6) * Math.cos(r * 0.6 - t * 0.4) + Math.sin((c + r) * 0.25 + t * 0.3);
        const h = (0.2 + Math.max(0, wave + 1.1) * 1.5) * w;
        dummy.position.set(x, -9, z);
        dummy.scale.set(1, Math.max(0.001, h), 1);
        dummy.updateMatrix();
        mesh.current!.setMatrixAt(i++, dummy.matrix);
      }
    }
    mesh.current!.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group} rotation-x={0.08}>
      <instancedMesh ref={mesh} args={[res.geo, res.mat, cols * rows]} frustumCulled={false} />
    </group>
  );
}
