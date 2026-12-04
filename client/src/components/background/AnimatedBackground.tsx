import { lazy, Suspense } from "react";
import { useReducedMotion } from "framer-motion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import StaticBackdrop from "./StaticBackdrop";

const EnvironmentCanvas = lazy(() => import("@/three/canvas/EnvironmentCanvas"));

/**
 * The living background of the whole site: a fixed, full-viewport WebGL environment behind all
 * content. Lazy-loaded (three.js is not in the main bundle); static CSS backdrop without WebGL.
 */
export default function AnimatedBackground() {
  const webgl = useWebGLSupport();
  const reduced = useReducedMotion() ?? false;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <StaticBackdrop />
      {webgl && (
        <Suspense fallback={null}>
          <EnvironmentCanvas reduced={reduced} />
        </Suspense>
      )}
    </div>
  );
}
