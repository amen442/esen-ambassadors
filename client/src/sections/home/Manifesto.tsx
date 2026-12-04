import Reveal from "@/animations/Reveal";
import { site } from "@/config/site";

// What the community stands for (from the project brief). Editable via settings in a later phase.
const PILLARS = [
  "Leadership",
  "Innovation",
  "Creativity",
  "Community",
  "Technology",
  "Collaboration",
  "Ambition",
  "Impact",
  "Professional growth",
];

export default function Manifesto() {
  return (
    <section id="universe" data-env="manifesto" aria-labelledby="manifesto-title" className="relative scroll-mt-20 py-32 sm:py-44">
      <div className="container-wide grid gap-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal>
            <p className="eyebrow flex items-center gap-4">
              <span className="text-cyan">01</span>
              <span aria-hidden className="h-px w-10 bg-ice/30" />
              The Universe
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 id="manifesto-title" className="mt-6 text-display font-medium text-stellar">
              {site.slogan}
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-ice/70">{site.statement}</p>
          </Reveal>
        </div>

        <ol aria-label="What we stand for" className="border-t border-line">
          {PILLARS.map((p, i) => (
            <li key={p} className="border-b border-line">
              <Reveal delay={i * 0.03} y={18}>
                <div className="group flex items-baseline justify-between gap-6 py-5 sm:py-6">
                  <span className="font-display text-[clamp(1.75rem,4vw,3.4rem)] font-medium leading-none tracking-tight text-stellar/90 transition-[color,transform] duration-700 ease-[var(--ease-cosmic)] group-hover:translate-x-3 group-hover:text-cyan">
                    {p}
                  </span>
                  <span className="font-display text-xs tracking-[0.2em] text-ice/40">{String(i + 1).padStart(2, "0")}</span>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
