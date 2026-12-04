import { useMemo } from "react";
import type { DeviceTier } from "@/three/controllers/portalState";

/**
 * Coarse capability tier, computed once. Drives particle counts, shadows, post-processing and DPR.
 * high: desktop with a decent CPU/GPU · mid: tablets / modest laptops · low: phones and weak devices.
 */
export function detectDeviceTier(): DeviceTier {
  if (typeof window === "undefined") return "mid";
  const w = window.innerWidth;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  if (w < 768 || (coarse && w < 1024) || cores <= 2 || memory <= 2) return "low";
  if (coarse || w < 1280 || cores <= 4 || memory <= 4) return "mid";
  return "high";
}

export function useDeviceTier(): DeviceTier {
  return useMemo(detectDeviceTier, []);
}
