import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Color, InstancedMesh, MathUtils, MeshBasicMaterial, MeshStandardMaterial, Object3D, type Group } from "three";
import { createSectorGeometry, seeded } from "./geometry";
import { palette } from "../materials/palette";
import { ease, portalState, range, type DeviceTier } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";

type Props = { tier: DeviceTier };

const dummy = new Object3D();

/**
 * The monumental gate: an outer ring of heavy machined segments that assemble during the intro
 * and open like an iris on scroll, an inner ring of fine "teeth" counter-rotating, and light inlays.
 */
export default function MonumentalFrame({ tier }: Props) {
  const segments = tier === "low" ? 36 : 48;
  const teeth = tier === "low" ? 72 : 120;
  const step = (Math.PI * 2) / segments;
  const toothStep = (Math.PI * 2) / teeth;

  const outer = useRef<Group>(null);
  const inner = useRef<Group>(null);
  const blocks = useRef<InstancedMesh>(null);
  const inlays = useRef<InstancedMesh>(null);
  const teethMesh = useRef<InstancedMesh>(null);

  const geos = useMemo(
    () => ({
      block: createSectorGeometry({ inner: 3.3, outer: 4.05, span: step * 0.86, depth: 0.62, bevel: 0.03 }),
      inlay: createSectorGeometry({ inner: 3.62, outer: 3.68, span: step * 0.7, depth: 0.04, bevel: 0 }),
      tooth: createSectorGeometry({ inner: 2.98, outer: 3.14, span: toothStep * 0.42, depth: 0.18, bevel: 0, steps: 1 }),
    }),
    [step, toothStep],
  );

  const mats = useMemo(
    () => ({
      metal: new MeshStandardMaterial({ color: "#1b2436", metalness: 0.92, roughness: 0.3, envMapIntensity: 1.25 }),
      tooth: new MeshStandardMaterial({ color: "#8fa6c8", metalness: 1, roughness: 0.22, envMapIntensity: 1.4 }),
      light: new MeshBasicMaterial({ toneMapped: false }),
    }),
    [],
  );

  // Per-segment random delays and the lit pattern of the inlays (deterministic).
  const seeds = useMemo(() => {
    const rnd = seeded(7);
    return Array.from({ length: segments }, () => ({ delay: rnd() * 0.35, z: rnd() }));
  }, [segments]);

  useLayoutEffect(() => {
    const c = new Color();
    for (let i = 0; i < segments; i++) {
      const lit = i % 4 === 0;
      c.copy(lit ? palette.cyan : palette.electric).multiplyScalar(lit ? 3.2 : 0.9);
      inlays.current!.setColorAt(i, c);
    }
    inlays.current!.instanceColor!.needsUpdate = true;
    for (let i = 0; i < teeth; i++) {
      dummy.position.set(0, 0, 0);
      dummy.rotation.set(0, 0, i * toothStep);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      teethMesh.current!.setMatrixAt(i, dummy.matrix);
    }
    teethMesh.current!.instanceMatrix.needsUpdate = true;
  }, [segments, teeth, toothStep]);

  useEffect(
    () => () => {
      Object.values(geos).forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    },
    [geos, mats],
  );

  useSceneFrame((elapsed, delta) => {
    const { intro, scroll, reduced } = portalState;
    const speed = reduced ? 0.15 : 1;
    const t = elapsed;
    const open = ease.inOutCubic(range(scroll, 0.05, 0.85));

    outer.current!.rotation.z += delta * 0.018 * speed;
    inner.current!.rotation.z -= delta * 0.05 * speed;

    for (let i = 0; i < segments; i++) {
      const s = seeds[i];
      // Each block flies in from outside and from depth, staggered.
      const k = ease.outExpo(range(intro, 0.08 + s.delay, 0.55 + s.delay));
      const radial = (1 - k) * 2.4 + open * (1.6 + s.z * 1.4);
      const angle = i * step;
      dummy.position.set(Math.cos(angle) * radial, Math.sin(angle) * radial, (1 - k) * -6 + open * (s.z - 0.5) * 3);
      dummy.rotation.set(open * (s.z - 0.5) * 0.6, 0, angle);
      // Quiet breathing on the z axis so the structure never feels frozen.
      dummy.position.z += Math.sin(t * 0.6 + i * 0.5) * 0.04 * speed;
      dummy.scale.setScalar(Math.max(k, 0.0001));
      dummy.updateMatrix();
      blocks.current!.setMatrixAt(i, dummy.matrix);
      dummy.position.z += 0.33;
      dummy.updateMatrix();
      inlays.current!.setMatrixAt(i, dummy.matrix);
    }
    blocks.current!.instanceMatrix.needsUpdate = true;
    inlays.current!.instanceMatrix.needsUpdate = true;

    const ti = ease.outCubic(range(intro, 0.3, 0.9));
    inner.current!.scale.setScalar(MathUtils.lerp(0.6, 1, ti) * (1 + open * 0.25));
    inner.current!.visible = ti > 0.001;
  });

  return (
    <group>
      <group ref={outer}>
        <instancedMesh ref={blocks} args={[geos.block, mats.metal, segments]} castShadow receiveShadow frustumCulled={false} />
        <instancedMesh ref={inlays} args={[geos.inlay, mats.light, segments]} frustumCulled={false} />
      </group>
      <group ref={inner}>
        <instancedMesh ref={teethMesh} args={[geos.tooth, mats.tooth, teeth]} frustumCulled={false} />
      </group>
    </group>
  );
}
