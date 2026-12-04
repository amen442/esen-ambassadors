import { ApiError } from "./http";

/** Turns a submission failure into an honest, user-facing message. Nothing is ever reported as sent when it wasn't. */
export function describeSubmitError(e: unknown, noun = "message"): { title: string; detail: string; fields: Record<string, string[]> } {
  if (e instanceof ApiError) {
    if (e.isOffline)
      return {
        title: `Your ${noun} was not sent.`,
        detail: "The submission service is not reachable right now (the backend may not be online yet). Your answers are kept on this page: please try again later.",
        fields: {},
      };
    if (e.status === 422) return { title: "Some fields need attention.", detail: e.message, fields: e.fieldErrors };
    if (e.status === 429) return { title: "Too many attempts.", detail: "Please wait a minute before trying again.", fields: {} };
    return { title: `Your ${noun} was not sent.`, detail: e.message, fields: {} };
  }
  return { title: `Your ${noun} was not sent.`, detail: "An unexpected error occurred. Please try again.", fields: {} };
}
