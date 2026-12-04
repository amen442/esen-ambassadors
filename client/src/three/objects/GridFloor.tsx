import { useEffect, useMemo } from "react";
import { PlaneGeometry } from "three";
import { createGridMaterial } from "../materials/gridMaterial";
import { FLOOR_Y } from "./Monoliths";
import { portalState } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";

/** Infinite-feeling architectural floor with a light pool under the portal. */
export default function GridFloor({ shadows }: { shadows: boolean }) {
  const res = useMemo(() => ({ geo: new PlaneGeometry(70, 70), mat: createGridMaterial() }), []);
  useEffect(() => () => {
    res.geo.dispose();
    res.mat.dispose();
  }, [res]);

  useSceneFrame((elapsed) => {
    res.mat.uniforms.uTime.value = elapsed * (portalState.reduced ? 0.2 : 1);
    res.mat.uniforms.uEnergy.value = portalState.intro;
  });

  return (
    <group position-y={FLOOR_Y} rotation-x={-Math.PI / 2}>
      <mesh geometry={res.geo} material={res.mat} renderOrder={-1} />
      {shadows && (
        <mesh geometry={res.geo} receiveShadow position-z={0.002}>
          <shadowMaterial transparent opacity={0.45} color="#02040a" />
        </mesh>
      )}
    </group>
  );
}
