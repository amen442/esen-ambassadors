import { useRef, useState, type KeyboardEvent } from "react";
import { FileText, Upload, X } from "lucide-react";
import { CV_MAX_MB } from "@/lib/validation";

export function Counter({ value, max, min }: { value: string; max: number; min?: number }) {
  const n = value.trim().length;
  const tone = n > max ? "text-red-300" : min && n < min ? "text-ice/40" : "text-cyan";
  return <span className={`font-display text-xs tabular-nums ${tone}`} aria-live="polite">{n}/{max}</span>;
}

/** Chips input: Enter or comma adds a tag, Backspace on empty removes the last one. */
export function TagInput({ id, value, onChange, max = 10, suggestions = [], ...aria }: { id: string; value: string[]; onChange: (v: string[]) => void; max?: number; suggestions?: string[]; "aria-invalid"?: boolean; "aria-describedby"?: string }) {
  const [draft, setDraft] = useState("");
  const add = (raw: string) => {
    const t = raw.trim().replace(/,$/, "");
    if (!t || value.length >= max || value.some((v) => v.toLowerCase() === t.toLowerCase())) return;
    onChange([...value, t.slice(0, 40)]);
    setDraft("");
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(draft); }
    if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
  };
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-line py-2 focus-within:border-cyan">
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-full bg-electric/20 py-1 pl-3 pr-1 text-sm text-stellar">
            {t}
            <button type="button" onClick={() => onChange(value.filter((v) => v !== t))} className="grid size-5 place-items-center rounded-full hover:bg-white/10" aria-label={`Remove ${t}`}><X className="size-3" aria-hidden /></button>
          </span>
        ))}
        <input id={id} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} onBlur={() => add(draft)} disabled={value.length >= max}
          placeholder={value.length >= max ? `Maximum ${max} skills` : "Type a skill and press Enter"} className="min-w-[12rem] flex-1 bg-transparent py-1 text-lg text-stellar placeholder:text-ice/30 focus:outline-none" {...aria} />
      </div>
      {suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2" aria-label="Suggestions">
          {suggestions.filter((s) => !value.includes(s)).slice(0, 8).map((s) => (
            <button key={s} type="button" onClick={() => add(s)} className="rounded-full border border-dashed border-line px-3 py-1 text-xs text-ice/60 hover:border-cyan hover:text-cyan">+ {s}</button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Drag & drop file zone backed by a real <input type="file"> (keyboard and screen-reader friendly). */
export function FileDrop({ id, file, onChange, accept, ...aria }: { id: string; file: File | null; onChange: (f: File | null) => void; accept: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files?.[0]; if (f) onChange(f); }}
      className={`relative border border-dashed px-6 py-10 text-center transition-colors ${over ? "border-cyan bg-cyan/5" : aria["aria-invalid"] ? "border-red-400/60" : "border-ice/25"}`}
    >
      <input ref={input} id={id} type="file" accept={accept} className="sr-only" onChange={(e) => onChange(e.target.files?.[0] ?? null)} {...aria} />
      {file ? (
        <div className="flex items-center justify-center gap-4">
          <FileText className="size-8 text-cyan" aria-hidden />
          <div className="text-left">
            <p className="text-stellar">{file.name}</p>
            <p className="text-xs text-ice/50">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
          <button type="button" onClick={() => { onChange(null); if (input.current) input.current.value = ""; }} className="ml-4 rounded-full border border-line px-3 py-1 text-xs text-ice/70 hover:border-red-300 hover:text-red-300">Remove</button>
        </div>
      ) : (
        <label htmlFor={id} className="flex cursor-pointer flex-col items-center gap-3">
          <Upload className="size-7 text-ice/60" aria-hidden />
          <span className="text-stellar">Drop your CV here or <span className="text-cyan underline underline-offset-4">browse</span></span>
          <span className="text-xs text-ice/45">PDF, DOC or DOCX · {CV_MAX_MB} MB max</span>
        </label>
      )}
    </div>
  );
}

export function Checkbox({ id, checked, onChange, children, ...aria }: { id?: string; checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode; "aria-invalid"?: boolean; "aria-describedby"?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-4 text-sm leading-relaxed text-ice/75">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" {...aria} />
      <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center border border-ice/40 transition-colors peer-checked:border-cyan peer-checked:bg-cyan peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cyan">
        {checked && <svg viewBox="0 0 12 12" className="size-3 text-space"><path d="M2 6.5 5 9l5-6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>}
      </span>
      <span>{children}</span>
    </label>
  );
}

/** Result banner for submissions. */
export function FormAlert({ tone, title, children }: { tone: "error" | "info"; title: string; children?: React.ReactNode }) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`border px-5 py-4 ${tone === "error" ? "border-red-400/40 bg-red-500/[0.06]" : "border-cyan/30 bg-cyan/[0.05]"}`}>
      <p className={`font-display ${tone === "error" ? "text-red-200" : "text-cyan"}`}>{title}</p>
      {children && <div className="mt-1 text-sm text-ice/70">{children}</div>}
    </div>
  );
}
