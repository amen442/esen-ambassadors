type Props = { className?: string; label?: string };

/** Visible marker on any record that is not official content yet. */
export default function PlaceholderBadge({ className = "", label = "Placeholder" }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-dashed border-cyan/50 bg-space/70 px-2.5 py-0.5 font-display text-[0.6rem] uppercase tracking-[0.2em] text-cyan backdrop-blur ${className}`}
    >
      <span aria-hidden className="size-1 rounded-full bg-cyan" />
      {label}
    </span>
  );
}
