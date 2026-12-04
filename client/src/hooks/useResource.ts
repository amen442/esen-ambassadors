import { useCallback, useEffect, useState } from "react";

export type ResourceState<T> =
  | { status: "loading"; data: undefined; error: undefined }
  | { status: "success"; data: T; error: undefined }
  | { status: "error"; data: undefined; error: Error & { status?: number } };

/** Loads one resource with abort-on-unmount and a reload(). Pages render loading / error / empty / success. */
export function useResource<T>(load: (signal: AbortSignal) => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<ResourceState<T>>({ status: "loading", data: undefined, error: undefined });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ status: "loading", data: undefined, error: undefined });
    load(ctrl.signal).then(
      (data) => !ctrl.signal.aborted && setState({ status: "success", data, error: undefined }),
      (error) => !ctrl.signal.aborted && setState({ status: "error", data: undefined, error }),
    );
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, reload };
}
