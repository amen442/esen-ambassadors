import { hash } from "@/lib/format";

export type ArtVariant = "portal" | "orbit" | "grid" | "wave" | "monolith";

type Props = { seed: string | number; variant?: ArtVariant; className?: string; label?: string | false };

/**
 * Deterministic SVG artwork in the portal's visual language, standing in for missing photos.
 * Never mistaken for real imagery: it carries a "placeholder visual" label by default.
 */
export default function GenerativeArt({ seed, variant = "portal", className = "", label = "Placeholder visual" }: Props) {
  const h = hash(seed);
  const r = (n: number) => ((h >> n) & 255) / 255;
  const hue = r(0) > 0.5 ? "#19D9D0" : "#246BCE";
  const id = `g${h}`;
  const cx = 30 + r(3) * 40;
  const cy = 30 + r(7) * 40;

  return (
    <div className={`relative overflow-hidden bg-navy ${className}`}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <radialGradient id={`${id}c`} cx={`${cx}%`} cy={`${cy}%`} r="65%">
            <stop offset="0%" stopColor={hue} stopOpacity="0.55" />
            <stop offset="45%" stopColor="#101C35" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#080E1D" />
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#${id}c)`} />
        {variant === "portal" &&
          [34, 26, 19, 13].map((rad, i) => (
            <circle key={i} cx={cx} cy={cy} r={rad} fill="none" stroke={i % 2 ? "#B6D8FF" : hue} strokeOpacity={0.18 + i * 0.1} strokeWidth={i === 0 ? 2.4 : 0.35} strokeDasharray={i === 0 ? "3 1.2" : undefined} />
          ))}
        {variant === "orbit" &&
          [0, 1, 2].map((i) => (
            <ellipse key={i} cx="50" cy="50" rx={40 - i * 9} ry={12 + i * 6} fill="none" stroke="#B6D8FF" strokeOpacity={0.25} strokeWidth="0.3" transform={`rotate(${r(i * 4) * 180} 50 50)`} />
          ))}
        {variant === "grid" &&
          Array.from({ length: 11 }, (_, i) => (
            <g key={i} stroke="#B6D8FF" strokeOpacity="0.09" strokeWidth="0.25">
              <line x1={i * 10} y1="0" x2={i * 10} y2="100" />
              <line x1="0" y1={i * 10} x2="100" y2={i * 10} />
            </g>
          ))}
        {variant === "wave" &&
          Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M0 ${30 + i * 6} Q 25 ${20 + i * 6 + r(i) * 20} 50 ${30 + i * 6} T 100 ${30 + i * 6}`} fill="none" stroke={hue} strokeOpacity={0.08 + i * 0.03} strokeWidth="0.3" />
          ))}
        {variant === "monolith" &&
          [0, 1, 2, 3].map((i) => (
            <rect key={i} x={14 + i * 20 + r(i) * 4} y={20 + r(i + 2) * 25} width="5" height="80" fill="#17191C" stroke="#B6D8FF" strokeOpacity="0.15" strokeWidth="0.3" />
          ))}
        <circle cx={cx} cy={cy} r="2.2" fill="#F2F5FA" />
        <circle cx={cx} cy={cy} r="6" fill={hue} opacity="0.25" />
      </svg>
      {label && (
        <span className="absolute bottom-3 left-3 font-display text-[0.58rem] uppercase tracking-[0.22em] text-ice/50">{label}</span>
      )}
    </div>
  );
}
