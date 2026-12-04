/**
 * Where public content comes from.
 *  - "placeholder": clearly labelled preview content bundled in the app (current default; no backend yet)
 *  - "api": the Laravel REST API (Phase 6)
 * Submissions (join / contact) ALWAYS target the API: they are never faked.
 */
export type DataSource = "placeholder" | "api";
export const dataSource: DataSource = (import.meta.env.VITE_DATA_SOURCE as DataSource) === "api" ? "api" : "placeholder";
