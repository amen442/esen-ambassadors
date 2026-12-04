import { useSyncExternalStore } from "react";
import { Vector3 } from "three";

/**
 * Living environment: one persistent WebGL scene behind the whole site.
 * Each layer has a weight (0 → hidden, 1 → full). Sections declare a mood with data-env="…",
 * the ScrollEnvironmentController sets the target weights, the scene eases toward them.
 */
export type EnvKey =
  | "portal" | "manifesto" | "chapters" | "about" | "team" | "events" | "projects"
  | "impact" | "journal" | "partners" | "join" | "contact" | "default";

export type Weights = {
  particles: number; // ParticleUniverse density/brightness
  waves: number; // EnergyWaves
  network: number; // DigitalNetwork
  geometry: number; // FloatingGeometry: architectural fragments + glass
  frames: number; // FloatingGeometry: floating visual frames
  data: number; // DataStructures
  beams: number; // AtmosphericLighting: light beams
  portal: number; // Monumental portal
  glow: number; // overall atmospheric glow
};

const W = (w: Partial<Weights>): Weights => ({ particles: 0.8, waves: 0, network: 0, geometry: 0, frames: 0, data: 0, beams: 0.2, portal: 0, glow: 0.5, ...w });

export const PRESETS: Record<EnvKey, Weights> = {
  portal: W({ particles: 1, waves: 0.55, network: 0.15, geometry: 0.35, beams: 1, portal: 1, glow: 1 }),
  manifesto: W({ particles: 0.9, waves: 1, network: 0.2, geometry: 0.3, beams: 0.4, glow: 0.7 }),
  chapters: W({ particles: 0.8, waves: 0.3, network: 0.6, geometry: 0.5, beams: 0.3 }),
  about: W({ particles: 0.75, waves: 1, beams: 0.35, glow: 0.6 }),
  team: W({ particles: 0.6, network: 1, waves: 0.15, glow: 0.5 }),
  events: W({ particles: 1, frames: 1, waves: 0.25, beams: 0.5, glow: 0.7 }),
  projects: W({ particles: 0.6, geometry: 1, waves: 0.2, beams: 0.45 }),
  impact: W({ particles: 0.55, data: 1, network: 0.45, glow: 0.55 }),
  journal: W({ particles: 0.45, waves: 0.35, glow: 0.35, beams: 0.1 }),
  partners: W({ particles: 0.5, network: 0.35, geometry: 0.2, glow: 0.4 }),
  join: W({ particles: 1, waves: 0.8, beams: 0.9, network: 0.2, glow: 0.9 }),
  contact: W({ particles: 0.7, waves: 0.5, network: 0.45, glow: 0.55 }),
  default: W({ particles: 0.7, waves: 0.4, network: 0.3 }),
};

/** Route → mood used when no [data-env] section is in the middle of the viewport. */
export function routeEnv(pathname: string): EnvKey {
  const seg = pathname.split("/")[1] ?? "";
  const map: Record<string, EnvKey> = { "": "portal", about: "about", team: "team", experiences: "events", projects: "projects", impact: "impact", journal: "journal", partners: "partners", join: "join", contact: "contact" };
  return map[seg] ?? "default";
}

export const env = {
  target: { ...PRESETS.default } as Weights,
  current: { ...PRESETS.default, particles: 0, waves: 0, network: 0, geometry: 0, frames: 0, data: 0, beams: 0, portal: 0, glow: 0 } as Weights,
  key: "default" as EnvKey,
  /** Pointer in NDC (-1..1); smoothed copy for parallax. */
  mouse: { x: 0, y: 0, sx: 0, sy: 0, active: false },
  /** Pointer projected on the z = -6 plane, for world-space interactions. */
  mouseWorld: new Vector3(),
  scrollY: 0,
  /** Scroll-linked portal weight (0..1) while a [data-env="portal"] section is on screen; null otherwise. */
  portalLink: null as number | null,
  /** Inner-page cinematic hero: target dolly (0..1, scroll-linked), its smoothed value, and the entrance push-in (0 → 1). */
  heroTarget: 0,
  hero: 0,
  heroIntro: 1,
  velocity: 0, // px/frame, smoothed
  reduced: false,
  /** Set by the canvas: requests a frame when frameloop="demand" (reduced motion). */
  invalidate: () => {},
};

/** Dev-only diagnostics via URL: ?dpr=1&fx=0&off=beams,glow,waves (never active in production builds). */
export const debugFlags = (() => {
  if (!import.meta.env.DEV || typeof window === "undefined") return { dpr: null as number | null, fx: true, off: new Set<string>() };
  const q = new URLSearchParams(window.location.search);
  return { dpr: q.get("dpr") ? Number(q.get("dpr")) : null, fx: q.get("fx") !== "0", off: new Set((q.get("off") ?? "").split(",").filter(Boolean)) };
})();

/* Tiny external store: "the environment has rendered its first frame". */
let ready = false;
const listeners = new Set<() => void>();
export function setEnvReady(v: boolean) {
  ready = v;
  listeners.forEach((l) => l());
}
export function useEnvReady() {
  return useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => ready);
}
