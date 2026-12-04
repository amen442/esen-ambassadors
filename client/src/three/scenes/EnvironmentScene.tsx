import { Suspense } from "react";
import { Preload } from "@react-three/drei";
import type { DeviceTier } from "../controllers/portalState";
import { SceneTimerDriver } from "../controllers/sceneTimer";
import EnvironmentDriver from "../controllers/EnvironmentDriver";
import EnvCamera from "../controllers/EnvCamera";
import PortalLighting from "../lighting/PortalLighting";
import AtmosphericLighting from "../layers/AtmosphericLighting";
import ParticleUniverse from "../layers/ParticleUniverse";
import EnergyWaves from "../layers/EnergyWaves";
import DigitalNetwork from "../layers/DigitalNetwork";
import FloatingGeometry from "../layers/FloatingGeometry";
import DataStructures from "../layers/DataStructures";
import PortalScene from "./PortalScene";
import PortalLight from "../objects/PortalLight";
import PortalEffects from "../effects/PortalEffects";
import { palette } from "../materials/palette";
import { debugFlags } from "../environment/envState";

const on = (k: string) => !debugFlags.off.has(k);

/** The living environment: every layer is always mounted, each one shows itself according to its weight. */
export default function EnvironmentScene({ tier, fx }: { tier: DeviceTier; fx: boolean }) {
  return (
    <>
      <color attach="background" args={[palette.space]} />
      <fog attach="fog" args={[palette.space, 18, 72]} />
      <SceneTimerDriver />
      <EnvironmentDriver />
      <EnvCamera />

      <PortalLighting shadows={tier === "high"} />
      {on("atmo") && <AtmosphericLighting />}
      <PortalLight />

      {on("particles") && <ParticleUniverse tier={tier} />}
      {on("waves") && <EnergyWaves tier={tier} />}
      {on("network") && <DigitalNetwork tier={tier} />}
      {on("geometry") && <FloatingGeometry tier={tier} />}
      {on("data") && <DataStructures tier={tier} />}
      {on("portal") && <PortalScene tier={tier} />}

      {/* Compile every layer's shaders up front: no hitch the first time a mood appears. */}
      <Preload all />

      {fx && debugFlags.fx && (
        <Suspense fallback={null}>
          <PortalEffects />
        </Suspense>
      )}
    </>
  );
}
