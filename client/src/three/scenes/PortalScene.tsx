import { useRef } from "react";
import type { Group } from "three";
import type { DeviceTier } from "../controllers/portalState";
import { env } from "../environment/envState";
import { useSceneFrame } from "../controllers/sceneTimer";
import MonumentalFrame from "../objects/MonumentalFrame";
import PortalRings from "../objects/PortalRings";
import EnergyCore from "../objects/EnergyCore";
import PortalMembrane from "../objects/PortalMembrane";
import LightRunners from "../objects/LightRunners";
import PortalDais from "../objects/PortalDais";
import Monoliths from "../objects/Monoliths";
import GridFloor from "../objects/GridFloor";
import FloatingShards from "../objects/FloatingShards";

/**
 * The Monumental Portal, the energy source of the environment. Its weight (env.current.portal)
 * drives visibility: when the visitor leaves it, the whole installation recedes into the fog.
 * Independent systems: outer frame rotation, inner teeth counter-rotation, core pulse,
 * floating shards, light runners, membrane, plus the environment's particles around it.
 */
export default function PortalScene({ tier }: { tier: DeviceTier }) {
  const group = useRef<Group>(null);
  const shadows = tier === "high";

  useSceneFrame(() => {
    const w = env.current.portal;
    const g = group.current!;
    g.visible = w > 0.005;
    // Leaving the hero: the gate rushes toward the camera and through it (fly-through).
    const k = 1 - w;
    g.position.z = k * k * 16;
    g.position.y = -k * 1.5;
  });

  return (
    <group ref={group}>
      <group position-y={0.35}>
        <PortalMembrane />
        <MonumentalFrame tier={tier} />
        <PortalRings tier={tier} />
        <EnergyCore tier={tier} />
        <LightRunners />
      </group>
      <FloatingShards tier={tier} />
      <PortalDais />
      <Monoliths tier={tier} />
      <GridFloor shadows={shadows} />
    </group>
  );
}
