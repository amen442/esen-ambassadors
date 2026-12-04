import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { env, PRESETS, routeEnv, type EnvKey } from "../environment/envState";

/**
 * DOM side of the environment. Reads which [data-env] section crosses the middle of the viewport
 * (falls back to the route's mood), tracks scroll position/velocity and the pointer.
 * Never touches scrolling itself: listeners are passive.
 */
export default function ScrollEnvironmentController() {
  const { pathname } = useLocation();

  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;

    const pick = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let key: EnvKey = routeEnv(pathname);
      // The portal does not cross-fade on a timer: its exit is tied to the scroll position.
      let link: number | null = null;
      document.querySelectorAll<HTMLElement>('[data-env="portal"]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) link = Math.min(1, Math.max(0, (r.bottom - window.innerHeight * 0.1) / (window.innerHeight * 0.6)));
      });
      env.portalLink = link;
      document.querySelectorAll<HTMLElement>("[data-env]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) key = el.dataset.env as EnvKey; // deepest/last match wins
      });
      if (PRESETS[key] && key !== env.key) {
        env.key = key;
        Object.assign(env.target, PRESETS[key]);
      }
      const y = window.scrollY;
      env.velocity = env.velocity * 0.8 + (y - lastY) * 0.2;
      lastY = y;
      env.scrollY = y;
      env.invalidate();
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(pick); };

    // Pages are lazy: re-evaluate for a short while after navigation, then on scroll/resize.
    const timers = [0, 120, 400, 900].map((t) => window.setTimeout(schedule, t));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; // touch: no hover-driven parallax
      env.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      env.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
      env.mouse.active = true;
    };
    const onLeave = () => (env.mouse.active = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return null;
}
