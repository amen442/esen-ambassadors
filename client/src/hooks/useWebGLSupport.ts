/**
 * True when a WebGL2 (or WebGL1) context can be created. Probed ONCE per session and cached:
 * creating a throw-away context while the environment canvas is alive stalls the GPU (measured ~2.7 s).
 */
let cached: boolean | null = null;

export function hasWebGL(): boolean {
  if (cached !== null) return cached;
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    cached = !!ctx;
    (ctx as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}

export function useWebGLSupport(): boolean {
  return hasWebGL();
}
