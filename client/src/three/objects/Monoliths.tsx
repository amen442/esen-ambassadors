import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { BoxGeometry, Color, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, TorusGeometry, type Mesh } from "three";
import { palette } from "../materials/palette";
import { ease, portalState, range, type DeviceTier } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";

export const FLOOR_Y = -3.6;

type Slab = { x: number; z: number; h: number; w: number };

/** Avenue of monoliths receding behind the portal, plus a distant horizon gate: gives the scene its scale. */
export default function Monoliths({ tier }: { tier: DeviceTier }) {
  const slabs = useMemo<Slab[]>(() => {
    const rows = tier === "low" ? 2 : 4;
    const out: Slab[] = [];
    for (let k = 0; k < rows; k++) {
      for (const side of [-1, 1]) {
        out.push({ x: side * (7.4 + k * 2.6), z: -2 - k * 5.5, h: 8.5 + k * 2.6, w: 0.75 + k * 0.1 });
      }
    }
    return out;
  }, [tier]);

  const slabRef = useRef<InstancedMesh>(null);
  const stripRef = useRef<InstancedMesh>(null);
  const horizon = useRef<Mesh>(null);

  const res = useMemo(
    () => ({
      box: new BoxGeometry(1, 1, 1),
      stone: new MeshStandardMaterial({ color: "#121a2b", metalness: 0.6, roughness: 0.55, envMapIntensity: 0.8 }),
      light: new MeshBasicMaterial({ toneMapped: false }),
      horizonGeo: new TorusGeometry(11, 0.05, 8, 220),
      horizonMat: new MeshBasicMaterial({ color: palette.electric.clone().multiplyScalar(1.6), toneMapped: false, transparent: true, opacity: 0.55 }),
    }),
    [],
  );

  useEffect(() => () => Object.values(res).forEach((r) => r.dispose()), [res]);

  useLayoutEffect(() => {
    const d = new Object3D();
    const c = new Color();
    slabs.forEach((s, i) => {
      d.position.set(s.x, FLOOR_Y + s.h / 2, s.z);
      d.rotation.set(0, 0, 0);
      d.scale.set(s.w, s.h, s.w);
      d.updateMatrix();
      slabRef.current!.setMatrixAt(i, d.matrix);
      // Thin light seam on the face turned toward the avenue axis.
      d.position.set(s.x - Math.sign(s.x) * (s.w / 2 + 0.005), FLOOR_Y + s.h * 0.45, s.z);
      d.scale.set(0.012, s.h * 0.7, 0.05);
      d.updateMatrix();
      stripRef.current!.setMatrixAt(i, d.matrix);
      c.copy(i < 2 ? palette.cyan : palette.electric).multiplyScalar(i < 2 ? 2.4 : 1.6);
      stripRef.current!.setColorAt(i, c);
    });
    slabRef.current!.instanceMatrix.needsUpdate = true;
    stripRef.current!.instanceMatrix.needsUpdate = true;
    stripRef.current!.instanceColor!.needsUpdate = true;
  }, [slabs]);

  useSceneFrame((elapsed) => {
    const k = ease.outCubic(range(portalState.intro, 0.35, 1));
    res.horizonMat.opacity = 0.55 * k;
    horizon.current!.rotation.z = elapsed * 0.01;
  });

  return (
    <group>
      <instancedMesh ref={slabRef} args={[res.box, res.stone, slabs.length]} castShadow receiveShadow />
      <instancedMesh ref={stripRef} args={[res.box, res.light, slabs.length]} />
      <mesh ref={horizon} geometry={res.horizonGeo} material={res.horizonMat} position={[0, 1.2, -24]} />
    </group>
  );
}
