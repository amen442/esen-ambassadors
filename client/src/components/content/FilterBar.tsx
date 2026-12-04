type Option = { value: string; label: string; count?: number };
type Props = { label: string; options: Option[]; value: string; onChange: (v: string) => void; className?: string };

/** Toggle-button filter group (aria-pressed), keyboard accessible. */
export default function FilterBar({ label, options, value, onChange, className = "" }: Props) {
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap gap-2 ${className}`}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`rounded-full border px-4 py-2 font-display text-xs tracking-wide transition-colors duration-300 ${
              active ? "border-cyan bg-cyan/10 text-cyan" : "border-line text-ice/70 hover:border-ice/40 hover:text-stellar"
            }`}
          >
            {o.label}
            {o.count !== undefined && <span className="ml-2 text-ice/40">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
