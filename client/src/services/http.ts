/**
 * Minimal HTTP client for the Laravel API. JSON by default, FormData for uploads,
 * typed errors (incl. Laravel 422 validation bags), timeout, and abort support.
 */
const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "http://localhost:8000/api";

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string[]>;
  constructor(message: string, status: number, fieldErrors: Record<string, string[]> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
  /** Network failure / backend not reachable. */
  get isOffline() {
    return this.status === 0;
  }
}

type Options = { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown; signal?: AbortSignal; timeoutMs?: number };

export async function http<T>(path: string, { method = "GET", body, signal, timeoutMs = 15000 }: Options = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new DOMException("Timeout", "TimeoutError")), timeoutMs);
  signal?.addEventListener("abort", () => controller.abort(signal.reason), { once: true });

  const isForm = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      signal: controller.signal,
      credentials: "include", // Sanctum SPA cookies
      headers: { Accept: "application/json", ...(body && !isForm ? { "Content-Type": "application/json" } : {}) },
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new ApiError("The server could not be reached.", 0);
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = (data && (data.message as string)) || `Request failed (${res.status}).`;
    throw new ApiError(message, res.status, (data && data.errors) || {});
  }
  return data as T;
}

export const apiUrl = API_URL;
