import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Value } from "@/types/content";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";

/**
 * Values arranged on an orbit around a core. Hover or focus a value to bring it to the centre.
 * Below lg the orbit becomes a vertical list (same buttons, same behaviour).
 */
export default function ValuesOrbit({ values }: { values: Value[] }) {
  const [active, setActive] = useState(0);
  const current = values[active];

  return (
    <div className="grid items-center gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* Orbit (desktop) */}
      <div className="relative mx-auto hidden aspect-square w-full max-w-[34rem] lg:block">
        <div aria-hidden className="absolute inset-0 rounded-full border border-ice/10" />
        <div aria-hidden className="absolute inset-[12%] rounded-full border border-dashed border-electric/25 motion-safe:animate-[spin_80s_linear_infinite]" />
        <div aria-hidden className="absolute inset-[30%] rounded-full bg-[radial-gradient(circle,rgb(25_217_208/0.22),transparent_70%)]" />
        <div className="absolute inset-[34%] grid place-items-center rounded-full border border-cyan/30 text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={active}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.45 }}
              className="px-4 font-display text-2xl font-medium text-stellar"
            >
              {current?.title}
            </motion.p>
          </AnimatePresence>
        </div>
        {values.map((v, i) => {
          const a = (i / values.length) * Math.PI * 2 - Math.PI / 2;
          const x = 50 + Math.cos(a) * 50;
          const y = 50 + Math.sin(a) * 50;
          const on = i === active;
          return (
            <button
              key={v.title}
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              aria-pressed={on}
              className="group absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <span className={`block size-3 rounded-full border transition-all duration-500 ${on ? "scale-150 border-cyan bg-cyan shadow-[0_0_18px_4px_rgb(25_217_208/0.6)]" : "border-ice/50 bg-space group-hover:border-cyan"}`} />
              <span className={`absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap font-display text-sm tracking-wide transition-colors ${on ? "text-cyan" : "text-ice/60"}`}>
                {v.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* List (all sizes) + description */}
      <div>
        <ol className="border-t border-line lg:hidden">
          {values.map((v, i) => (
            <li key={v.title} className="border-b border-line">
              <button type="button" onClick={() => setActive(i)} aria-pressed={i === active} className={`flex w-full items-baseline justify-between py-4 text-left font-display text-2xl ${i === active ? "text-cyan" : "text-stellar"}`}>
                {v.title}
                <span className="text-xs text-ice/40">{String(i + 1).padStart(2, "0")}</span>
              </button>
            </li>
          ))}
        </ol>
        <div aria-live="polite" className="mt-10 lg:mt-0">
          <p className="eyebrow">Value {String(active + 1).padStart(2, "0")} / {String(values.length).padStart(2, "0")}</p>
          <p className="mt-4 font-display text-[clamp(2.4rem,5vw,4.5rem)] font-medium leading-none tracking-tight text-stellar">{current?.title}</p>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ice/70">{current?.text}</p>
          {current?.isPlaceholder && <PlaceholderBadge className="mt-6" label="Draft — to be confirmed" />}
        </div>
      </div>
    </div>
  );
}
