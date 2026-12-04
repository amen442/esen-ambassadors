import "./threeConsole"; // must run before <Canvas> creates its store
import { useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";
import EnvironmentScene from "../scenes/EnvironmentScene";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { debugFlags, env, setEnvReady } from "../environment/envState";
import { sceneTimer } from "../controllers/sceneTimer";
import type { DeviceTier } from "../controllers/portalState";

// Full-screen, always-on canvas: pixel ratio capped lower than a hero-only canvas would be.
const DPR: Record<DeviceTier, [number, number]> = { low: [0.75, 1], mid: [0.9, 1.15], high: [1, 1.35] };
const START: Record<DeviceTier, number> = { low: 1, mid: 1.1, high: 1.25 };

/** Exposes invalidate() to the DOM controller (needed when frameloop="demand"). */
function Bridge() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    env.invalidate = () => invalidate();
    return () => {
      env.invalidate = () => {};
    };
  }, [invalidate]);
  return null;
}

/**
 * The single WebGL context of the site. Reduced motion → render on demand only, with time frozen.
 * Performance: fixed pixel ratio per tier; on a slow device bloom goes off, then one resolution step down.
 */
export default function EnvironmentCanvas({ reduced }: { reduced: boolean }) {
  const detected = useDeviceTier();
  // The tier is fixed for the session: changing it would rebuild every layer (multi-second shader recompile).
  const tier: DeviceTier = detected;
  const [fx, setFx] = useState(tier === "high");
  const [dpr, setDpr] = useState(debugFlags.dpr ?? START[detected]);

  useEffect(() => {
    env.reduced = reduced;
    sceneTimer.setTimescale(reduced ? 0 : 1);
    env.invalidate();
  }, [reduced]);

  useEffect(() => () => setEnvReady(false), []);

  return (
    <Canvas
      frameloop={reduced ? "demand" : "always"}
      dpr={dpr}
      shadows={tier === "high" ? "percentage" : false}
      camera={{ fov: 38, near: 0.1, far: 120, position: [0, 0.6, 24] }}
      gl={{ antialias: tier === "low", powerPreference: "high-performance", alpha: false, stencil: false, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.05, outputColorSpace: SRGBColorSpace }}
      onCreated={() => requestAnimationFrame(() => setEnvReady(true))}
      style={{ position: "absolute", inset: 0 }}
    >
      <Bridge />
      {/* Every pixel-ratio change reallocates all GPU buffers (measured: ~2.8 s stall on an integrated GPU),
          so the resolution never goes back up at runtime. Slow device: bloom off first, then one step down. */}
      <PerformanceMonitor
        bounds={() => [45, 1000]}
        flipflops={1}
        onDecline={() => {
          if (fx) setFx(false);
          else setDpr(DPR[tier][0]);
        }}
      />
      <EnvironmentScene tier={tier} fx={fx} />
    </Canvas>
  );
}
