import { useFrame } from "@react-three/fiber";
import { Timer } from "three";

/**
 * Shared THREE.Timer (THREE.Clock is deprecated since r183). Connected to the document so
 * elapsed time pauses while the tab is hidden: no animation jump when the user comes back.
 */
export const sceneTimer = new Timer();
if (typeof document !== "undefined") sceneTimer.connect(document);

/** Advances the timer once per frame, before every other frame callback (negative priority keeps R3F's auto-render). */
export function SceneTimerDriver() {
  useFrame(() => sceneTimer.update(), -1);
  return null;
}

/** useFrame variant that receives (elapsed, delta) from the shared Timer. Delta is clamped to avoid jumps. */
export function useSceneFrame(cb: (elapsed: number, delta: number) => void) {
  useFrame(() => cb(sceneTimer.getElapsed(), Math.min(sceneTimer.getDelta(), 1 / 20)));
}
