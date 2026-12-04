import { useThree } from "@react-three/fiber";
import { MathUtils, Plane, Raycaster, Vector2, Vector3 } from "three";
import { env, type Weights } from "../environment/envState";
import { useSceneFrame } from "./sceneTimer";

const plane = new Plane(new Vector3(0, 0, 1), 6); // z = -6
const ray = new Raycaster();
const ndc = new Vector2();
const hit = new Vector3();

/** Eases layer weights toward their targets, smooths the pointer and projects it into the world. */
export default function EnvironmentDriver() {
  const camera = useThree((s) => s.camera);

  useSceneFrame((_, delta) => {
    const dt = env.reduced ? 1 : delta; // reduced motion: snap, no long cross-fades
    let moving = false;
    (Object.keys(env.target) as (keyof Weights)[]).forEach((k) => {
      const next = env.reduced ? env.target[k] : MathUtils.damp(env.current[k], env.target[k], 1.8, dt);
      if (Math.abs(next - env.target[k]) > 0.001) moving = true;
      env.current[k] = next;
    });

    const tx = env.mouse.active && !env.reduced ? env.mouse.x : 0;
    const ty = env.mouse.active && !env.reduced ? env.mouse.y : 0;
    env.mouse.sx = MathUtils.damp(env.mouse.sx, tx, 2.5, delta);
    env.mouse.sy = MathUtils.damp(env.mouse.sy, ty, 2.5, delta);
    env.velocity *= 0.92;

    // Cinematic hero dolly: follows the scroll closely, eases back gently once the stage is left.
    const heroRate = env.heroTarget > env.hero ? 6 : 1.6;
    env.hero = env.reduced ? 0 : MathUtils.damp(env.hero, env.heroTarget, heroRate, delta);
    if (Math.abs(env.hero - env.heroTarget) > 0.001 || env.heroIntro < 1) moving = true;

    ndc.set(env.mouse.sx, env.mouse.sy);
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, hit)) env.mouseWorld.copy(hit);

    if (env.portalLink !== null) {
      env.current.portal = env.portalLink;
      env.target.portal = env.portalLink;
    }
    if (moving) env.invalidate();
  });

  return null;
}
