import { useId, type ReactNode } from "react";

export type FieldRenderProps = { id: string; "aria-invalid": boolean; "aria-describedby"?: string; "aria-required"?: boolean };

type Props = {
  label: string;
  required?: boolean;
  hint?: ReactNode;
  error?: string | null;
  aside?: ReactNode; // e.g. character counter
  children: (p: FieldRenderProps) => ReactNode;
};

/** Label + control + hint + error, all wired with ids for screen readers. */
export default function Field({ label, required, hint, error, aside, children }: Props) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-err` : undefined;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-display text-xs uppercase tracking-[0.2em] text-ice/70">
          {label} {required ? <span className="text-cyan" aria-hidden>*</span> : <span className="normal-case tracking-normal text-ice/40">(optional)</span>}
        </label>
        {aside}
      </div>
      {children({ id, "aria-invalid": !!error, "aria-describedby": [hintId, errId].filter(Boolean).join(" ") || undefined, "aria-required": required || undefined })}
      {hint && !error && <p id={hintId} className="mt-2 text-xs text-ice/45">{hint}</p>}
      {error && <p id={errId} role="alert" className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}

export const inputClass =
  "w-full border-b border-line bg-transparent py-3 text-lg text-stellar placeholder:text-ice/30 transition-colors focus:border-cyan focus:outline-none aria-[invalid=true]:border-red-400/70";
