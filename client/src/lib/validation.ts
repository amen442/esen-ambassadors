/** Client-side validation. The Laravel backend re-validates everything; this only gives fast feedback. */
export type Errors<T> = Partial<Record<keyof T, string>>;

export const rules = {
  required: (v: unknown, label: string) => (v === undefined || v === null || String(v).trim() === "" ? `${label} is required.` : null),
  email: (v: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : "Enter a valid email address."),
  phone: (v: string) => (/^\+?[0-9\s().-]{8,20}$/.test(v.trim()) ? null : "Enter a valid phone number (8 to 20 digits)."),
  min: (v: string, n: number, label: string) => (v.trim().length < n ? `${label} needs at least ${n} characters (${v.trim().length}/${n}).` : null),
  max: (v: string, n: number, label: string) => (v.length > n ? `${label} must stay under ${n} characters.` : null),
  linkedin: (v: string) => (!v.trim() || /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/.+/i.test(v.trim()) ? null : "Use a full LinkedIn URL, e.g. https://www.linkedin.com/in/your-name"),
};

export const CV_TYPES = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
export const CV_MAX_MB = 5;

export function validateCv(file: File | null): string | null {
  if (!file) return "Please attach your CV.";
  const okExt = /\.(pdf|docx?)$/i.test(file.name);
  if (!okExt || (file.type && !CV_TYPES.includes(file.type))) return "Your CV must be a PDF, DOC or DOCX file.";
  if (file.size > CV_MAX_MB * 1024 * 1024) return `Your CV must be ${CV_MAX_MB} MB or smaller.`;
  return null;
}

/** First non-null message wins. */
export const first = (...checks: (string | null)[]) => checks.find(Boolean) ?? null;
