import { useThree } from "@react-three/fiber";
import { MathUtils, Vector3, type PerspectiveCamera } from "three";
import { env } from "../environment/envState";
import { ease, portalState, range } from "./portalState";
import { useSceneFrame } from "./sceneTimer";

const FOV = 38;
const portalPos = new Vector3();
const portalLook = new Vector3();
const envPos = new Vector3();
const envLook = new Vector3();
const look = new Vector3();

/** Units of camera travel per scrolled pixel outside the portal: the environment drifts with the page. */
export const SCROLL_TO_WORLD = 0.0032;

/**
 * One camera for the whole site, blending two poses by the portal weight:
 *  - portal pose: entrance push-in, pointer parallax and scroll dolly through the gate (home hero)
 *  - environment pose: slow descent with the page, pointer parallax, gentle breathing
 * On wide screens a view offset moves the portal to the right of the headline.
 */
export default function EnvCamera() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);

  useSceneFrame((t) => {
    const w = env.current.portal;
    const aspect = size.width / size.height;
    const { scroll, intro } = portalState;
    const mx = env.mouse.sx;
    const my = env.mouse.sy;

    // ── Portal pose ───────────────────────────────
    const fovRad = MathUtils.degToRad(FOV);
    const wide = aspect > 1.15;
    const fitZ = 8.8 / (2 * Math.tan(fovRad / 2) * Math.min(aspect, 1.6));
    const baseZ = wide ? 17.5 : Math.min(Math.max(17, fitZ), 28);
    const enter = ease.inOutCubic(range(scroll, 0, 1));
    const arrive = 1 - ease.outCubic(range(intro, 0, 1));
    const par = 1 - enter * 0.7;
    portalPos.set(mx * 1.2 * par, 0.6 + my * 0.7 * par - enter * 0.4 + arrive * 1.5, MathUtils.lerp(baseZ, 5.4, enter) + arrive * 9);
    const lift = wide ? -0.2 : -2.4; // portrait: keep room under the portal for the copy
    portalLook.set(mx * 0.3, MathUtils.lerp(lift, 0.35, enter), 0);

    // ── Environment pose ──────────────────────────
    const baseY = -env.scrollY * SCROLL_TO_WORLD;
    const breathe = env.reduced ? 0 : Math.sin(t * 0.15) * 0.25;
    // Inner-page hero: entrance push-in from afar, then a scroll-driven fly-through into the scene.
    const dolly = env.reduced ? 0 : ease.inOutCubic(env.hero);
    const arriveEnv = env.reduced ? 0 : 1 - ease.outCubic(env.heroIntro);
    envPos.set(mx * 1.1 * (1 - dolly * 0.5), baseY + my * 0.6 + breathe + arriveEnv * 2.2 - dolly * 0.6, 15 - dolly * 9 + arriveEnv * 10);
    envLook.set(mx * 0.25 + dolly * 0.8, baseY + breathe * 0.5 - dolly * 0.4, -4 - dolly * 6);

    camera.position.lerpVectors(envPos, portalPos, w);
    look.lerpVectors(envLook, portalLook, w);
    camera.lookAt(look);
    camera.rotation.z += (mx * -0.015 + enter * 0.05 * w + (dolly * 0.09 - arriveEnv * 0.06) * (1 - w)) * (env.reduced ? 0 : 1);

    // Asymmetric composition: shift the frame so the gate sits right of the headline.
    const offset = wide ? -size.width * 0.21 * w * (1 - enter) : 0;
    if (Math.abs(offset) > 0.5) camera.setViewOffset(size.width, size.height, offset, 0, size.width, size.height);
    else if (camera.view?.enabled) camera.clearViewOffset();
  });

  return null;
}
