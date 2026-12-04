import { useEffect, useMemo, useRef } from "react";
import { InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, OctahedronGeometry, TetrahedronGeometry } from "three";
import { seeded } from "./geometry";
import { palette } from "../materials/palette";
import { ease, portalState, range, type DeviceTier } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";

type Shard = { r: number; a: number; y: number; z: number; s: number; speed: number; spin: number; phase: number };

const dummy = new Object3D();

function makeShards(count: number, seed: number): Shard[] {
  const rnd = seeded(seed);
  return Array.from({ length: count }, () => ({
    r: 4.6 + rnd() * 4.2,
    a: rnd() * Math.PI * 2,
    y: (rnd() - 0.5) * 5.5,
    z: (rnd() - 0.5) * 5,
    s: 0.05 + Math.pow(rnd(), 2.2) * 0.32,
    speed: (0.02 + rnd() * 0.05) * (rnd() > 0.5 ? 1 : -1),
    spin: 0.2 + rnd() * 0.8,
    phase: rnd() * 10,
  }));
}

/** Geometric debris orbiting the gate. A few are lit fragments of energy. */
export default function FloatingShards({ tier }: { tier: DeviceTier }) {
  const metalCount = tier === "low" ? 16 : tier === "mid" ? 28 : 40;
  const litCount = tier === "low" ? 4 : 8;

  const metalRef = useRef<InstancedMesh>(null);
  const litRef = useRef<InstancedMesh>(null);

  const res = useMemo(
    () => ({
      metalShards: makeShards(metalCount, 11),
      litShards: makeShards(litCount, 23).map((s) => ({ ...s, s: s.s * 0.45, r: s.r * 0.8 })),
      octa: new OctahedronGeometry(1, 0),
      tetra: new TetrahedronGeometry(1, 0),
      metal: new MeshStandardMaterial({ color: "#9fb3d1", metalness: 1, roughness: 0.25, flatShading: true, envMapIntensity: 1.3 }),
      lit: new MeshBasicMaterial({ color: palette.cyan.clone().multiplyScalar(3), toneMapped: false }),
    }),
    [metalCount, litCount],
  );

  useEffect(
    () => () => {
      res.octa.dispose();
      res.tetra.dispose();
      res.metal.dispose();
      res.lit.dispose();
    },
    [res],
  );

  useSceneFrame((elapsed) => {
    const { intro, scroll, reduced } = portalState;
    const t = elapsed * (reduced ? 0.15 : 1);
    const appear = ease.outCubic(range(intro, 0.45, 1));
    const scatter = ease.inOutCubic(range(scroll, 0.05, 0.9));

    const place = (mesh: InstancedMesh, list: Shard[]) => {
      list.forEach((s, i) => {
        const a = s.a + t * s.speed;
        const r = s.r * (1 + scatter * 1.6);
        dummy.position.set(Math.cos(a) * r, s.y + Math.sin(t * 0.4 + s.phase) * 0.3, s.z + Math.sin(a) * 1.5 - scatter * 2);
        dummy.rotation.set(t * s.spin + s.phase, t * s.spin * 0.7, s.phase);
        dummy.scale.setScalar(s.s * appear);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    place(metalRef.current!, res.metalShards);
    place(litRef.current!, res.litShards);
  });

  return (
    <group>
      <instancedMesh ref={metalRef} args={[res.octa, res.metal, metalCount]} castShadow frustumCulled={false} />
      <instancedMesh ref={litRef} args={[res.tetra, res.lit, litCount]} frustumCulled={false} />
    </group>
  );
}
