import { useRef } from "react";
import type { PointLight } from "three";
import { palette } from "../materials/palette";
import { env } from "../environment/envState";
import { portalState } from "../controllers/portalState";
import { useSceneFrame } from "../controllers/sceneTimer";

/**
 * Light cast by the energy core. Deliberately lives OUTSIDE the portal group: three.js compiles one
 * shader variant per light count, so a light that disappears with the portal forced every metal
 * material to recompile on the next page (measured: ~2.5 s freeze). It stays, at intensity 0.
 */
export default function PortalLight() {
  const light = useRef<PointLight>(null);
  useSceneFrame(() => {
    const w = env.current.portal;
    const k = 1 - w;
    light.current!.position.set(0, 0.35 - k * 1.5, k * k * 16);
    light.current!.intensity = portalState.energy * 38 * w;
  });
  return <pointLight ref={light} color={palette.cyan} distance={14} decay={1.6} intensity={0} />;
}
