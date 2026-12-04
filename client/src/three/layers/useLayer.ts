import { useThree } from "@react-three/fiber";
import type { Object3D } from "three";
import { SCROLL_TO_WORLD } from "../controllers/EnvCamera";
import { env } from "../environment/envState";

/** Follow the camera's scroll descent by `factor` (1 = fixed to the viewport, 0 = fixed in the world): depth parallax. */
export function followScroll(obj: Object3D, factor: number) {
  obj.position.y = -env.scrollY * SCROLL_TO_WORLD * factor;
}

export function useViewportAspect() {
  return useThree((s) => s.size.width / s.size.height);
}
