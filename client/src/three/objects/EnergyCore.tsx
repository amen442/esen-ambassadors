import { Suspense, useEffect, useMemo, useRef } from "react";
import { Billboard } from "@react-three/drei";
import { PlaneGeometry, type Group, type Mesh } from "three";
import { createGlowMaterial, createShockwaveMaterial } from "../materials/coreMaterial";
import CoreEmblem from "./CoreEmblem";
import { palette } from "../materials/palette";
import { ease, portalState, range, type DeviceTier } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";

const PULSE_PERIOD = 4.2;

/** The heart of the portal: the 3D ESEN Ambassadors emblem, layered halos, periodic shockwave and the light it casts. */
export default function EnergyCore({ tier }: { tier: DeviceTier }) {
  const group = useRef<Group>(null);
  const core = useRef<Group>(null);
  const wave = useRef<Mesh>(null);

  const res = useMemo(() => {
    return {
      plane: new PlaneGeometry(1, 1),
      haloInner: createGlowMaterial(palette.cyan, 2.2),
      haloOuter: createGlowMaterial(palette.electric, 3.2),
      wave: createShockwaveMaterial(),
    };
  }, [tier]);

  useEffect(
    () => () => {
      res.plane.dispose();
      res.haloInner.dispose();
      res.haloOuter.dispose();
      res.wave.dispose();
    },
    [res],
  );

  useSceneFrame((elapsed) => {
    const { intro, scroll, charge, reduced } = portalState;
    const t = elapsed * (reduced ? 0.2 : 1);
    const ignite = ease.outCubic(range(intro, 0.0, 0.5));
    const enter = ease.inOutCubic(range(scroll, 0.1, 1));
    const pulse = 1 + Math.sin(t * 2.1) * 0.08 + Math.sin(t * 5.3) * 0.025;
    const energy = ignite * pulse * (1 + charge * 0.7) * (1 + enter * 0.6);

    res.haloInner.uniforms.uOpacity.value = energy * 0.9;
    res.haloOuter.uniforms.uOpacity.value = energy * 0.42;
    core.current!.scale.setScalar(Math.max(0.0001, ignite) * (1 + charge * 0.06) * (1 + enter * 0.3));

    // Shockwave: one wave every PULSE_PERIOD seconds, only once the portal is alive.
    const p = (t % PULSE_PERIOD) / PULSE_PERIOD;
    res.wave.uniforms.uProgress.value = ease.outCubic(p);
    wave.current!.visible = intro > 0.6 && !reduced;

    portalState.energy = energy;
    group.current!.position.y = Math.sin(t * 0.5) * 0.04;
  });

  return (
    <group ref={group}>
      <group ref={core}>
        <Suspense fallback={null}>
          <CoreEmblem tier={tier} />
        </Suspense>
      </group>
      <Billboard>
        <mesh geometry={res.plane} material={res.haloInner} scale={4.2} />
        <mesh geometry={res.plane} material={res.haloOuter} scale={12} />
      </Billboard>
      <mesh ref={wave} geometry={res.plane} material={res.wave} scale={8} position-z={0.05} />
    </group>
  );
}
