import { setConsoleFunction } from "three";

/**
 * @react-three/fiber 9 still instantiates THREE.Clock inside its store (no option to inject a Timer;
 * the fix ships in R3F v10, still canary). Our own code uses THREE.Timer (see sceneTimer.ts).
 * This filter drops ONLY that one deprecation message; every other three.js log goes through untouched.
 * Remove this file once R3F v10 is stable.
 */
const R3F_CLOCK_WARNING = "THREE.Clock: This module has been deprecated";

setConsoleFunction((type: string, message: string, ...params: unknown[]) => {
  if (type === "warn" && message.startsWith(R3F_CLOCK_WARNING)) return;
  const method = (console as unknown as Record<string, (...a: unknown[]) => void>)[type] ?? console.log;
  method(message, ...params);
});
