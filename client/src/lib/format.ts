import type { Flagged, ISODate } from "@/types/content";

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
const shortFmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" });

/** Placeholder records never display a date: they'd read as real information. */
export function formatDate(date: ISODate | null, item?: Flagged): string {
  if (item?.isPlaceholder || !date) return "Date TBA";
  return dateFmt.format(new Date(date));
}

export function dateParts(date: ISODate | null, item?: Flagged) {
  if (item?.isPlaceholder || !date) return { day: "TBA", month: "Date to be announced", year: "" };
  const d = new Date(date);
  const [day, month] = shortFmt.format(d).split(" ");
  return { day, month, year: String(d.getFullYear()) };
}

export const isUpcoming = (date: ISODate | null) => !date || new Date(date).getTime() >= Date.now() - 86400000;

export const pad = (n: number) => String(n).padStart(2, "0");

/** Splits stored text into blocks: paragraphs and "## " subheadings. */
export function textBlocks(text: string) {
  return text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => (b.startsWith("## ") ? { type: "h" as const, text: b.slice(3) } : { type: "p" as const, text: b }));
}

/** Stable hash used to seed generative placeholder visuals. */
export function hash(input: string | number) {
  const s = String(input);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
