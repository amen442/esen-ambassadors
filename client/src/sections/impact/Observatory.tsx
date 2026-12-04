import { motion, useReducedMotion } from "framer-motion";
import type { Statistic } from "@/types/content";

/** Degrees, one per orbit (outer → inner), alternating left / right. */
const LABEL_ANGLES = [-120, -50, -160, -15, 160, 20];

/**
 * Each statistic is one orbit. Verified values draw an arc proportional to the largest figure;
 * unverified ones stay as dashed, slowly turning orbits labelled "awaiting verification".
 */
export default function Observatory({ stats, active, onActive }: { stats: Statistic[]; active: number; onActive: (i: number) => void }) {
  const reduce = useReducedMotion();
  const max = Math.max(1, ...stats.map((s) => s.value ?? 0));
  const verified = stats.filter((s) => s.value !== null).length;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[40rem]">
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        {stats.map((s, i) => {
          const r = 92 - i * 14;
          const c = 2 * Math.PI * r;
          const on = i === active;
          const ratio = s.value !== null ? s.value / max : 0;
          return (
            <g key={s.key}>
              <circle cx="100" cy="100" r={r} fill="none" stroke="#B6D8FF" strokeOpacity={on ? 0.45 : 0.18} strokeWidth="0.4" strokeDasharray={s.value === null ? "1 2.2" : undefined}
                className={s.value === null && !reduce ? "origin-center animate-[spin_90s_linear_infinite] [transform-box:fill-box]" : ""} style={{ animationDirection: i % 2 ? "reverse" : "normal" }} />
              {s.value !== null && (
                <motion.circle cx="100" cy="100" r={r} fill="none" stroke={on ? "#19D9D0" : "#246BCE"} strokeWidth={on ? 2.4 : 1.6} strokeLinecap="round"
                  strokeDasharray={c} initial={{ strokeDashoffset: c }} whileInView={{ strokeDashoffset: c * (1 - ratio) }} viewport={{ once: true }}
                  transition={{ duration: reduce ? 0 : 2, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }} />
              )}
            </g>
          );
        })}
      </svg>
      {/* Orbit selectors */}
      {stats.map((s, i) => {
        const r = (92 - i * 14) / 2; // % of the box
        const a = ((LABEL_ANGLES[i % LABEL_ANGLES.length]) * Math.PI) / 180; // alternate sides so labels never collide
        return (
          <button key={s.key} type="button" onClick={() => onActive(i)} onMouseEnter={() => onActive(i)} onFocus={() => onActive(i)} aria-pressed={i === active}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-3 py-1 font-display text-[0.62rem] uppercase tracking-[0.18em] backdrop-blur transition-colors ${i === active ? "border-cyan bg-space/80 text-cyan" : "border-line bg-space/60 text-ice/60 hover:text-stellar"}`}
            style={{ left: `${50 + Math.cos(a) * r}%`, top: `${50 + Math.sin(a) * r}%` }}>
            {s.label}
          </button>
        );
      })}
      <div className="absolute inset-[38%] grid place-items-center rounded-full bg-[radial-gradient(circle,rgb(25_217_208/0.16),transparent_70%)] text-center">
        <div>
          <p className="font-display text-4xl font-medium text-stellar">{verified}<span className="text-ice/40">/{stats.length}</span></p>
          <p className="mt-1 text-[0.62rem] uppercase tracking-[0.2em] text-ice/50">verified</p>
        </div>
      </div>
    </div>
  );
}
