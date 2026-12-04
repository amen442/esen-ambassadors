/**
 * Mutable, render-loop friendly state shared between the DOM (pointer, scroll, GSAP intro)
 * and the 3D scene. Mutated directly, read inside useFrame: no React re-render per frame.
 */
export type DeviceTier = "low" | "mid" | "high";

export const portalState = {
  /** Pointer in normalized device coords, -1..1 (raw target; the rig smooths it). */
  pointer: { x: 0, y: 0 },
  /** Progress through the hero stage, 0 (top) → 1 (portal fully entered). */
  scroll: 0,
  /** Entrance timeline, 0 → 1, driven by GSAP. */
  intro: 0,
  /** CTA hover energy, 0 → 1, makes the core flare. */
  charge: 0,
  /** Current core energy, written by EnergyCore, read by the PortalLight. */
  energy: 0,
  reduced: false,
};

export const ease = {
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  outExpo: (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
};

/** Remaps v from [a,b] to [0,1], clamped. */
export const range = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
