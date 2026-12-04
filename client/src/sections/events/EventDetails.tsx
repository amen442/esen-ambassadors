import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Mic } from "lucide-react";
import type { EventFigure, EventLink, PartnerGroup, ProgrammeSlot, Speaker } from "@/types/content";
import Counter from "@/animations/Counter";
import Reveal from "@/animations/Reveal";
import Visual from "@/components/media/Visual";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Key figures: big counters that tick up when they enter the viewport. */
export function EventFigures({ figures }: { figures: EventFigure[] }) {
  return (
    <section aria-label="Key figures" className="border-y border-line bg-space/40">
      <dl className="container-wide grid grid-cols-2 sm:grid-cols-3 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
        {figures.map((f, i) => {
          const m = f.value.match(/^(\d+)(.*)$/);
          return (
            <Reveal key={f.label} delay={i * 0.08} className="border-line py-10 pr-6 [&:not(:first-child)]:lg:border-l [&:not(:first-child)]:lg:pl-8">
              <dd className="font-display text-[clamp(2.6rem,5vw,4.2rem)] font-medium leading-none tracking-tighter text-stellar">
                {m ? <Counter value={Number(m[1])} suffix={m[2]} /> : f.value}
              </dd>
              <dt className="eyebrow mt-4 text-cyan">{f.label}</dt>
            </Reveal>
          );
        })}
      </dl>
    </section>
  );
}

/** Programme: times on a spine that draws itself as the section scrolls by. */
export function EventProgramme({ slots }: { slots: ProgrammeSlot[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const draw = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  return (
    <section aria-labelledby="programme-title" className="container-wide py-20">
      <Reveal><h2 id="programme-title" className="eyebrow mb-12">Programme · {slots.length} moments</h2></Reveal>
      <ol ref={ref} className="relative ml-2 max-w-4xl">
        <span aria-hidden className="absolute bottom-2 left-0 top-2 w-px bg-line" />
        <motion.span aria-hidden style={{ scaleY: reduce ? 1 : draw }} className="absolute bottom-2 left-0 top-2 w-px origin-top bg-gradient-to-b from-cyan via-cyan to-electric shadow-[0_0_12px_rgb(25_217_208/0.7)]" />
        {slots.map((s, i) => (
          <motion.li
            key={`${s.time}-${i}`}
            initial={reduce ? false : { opacity: 0, x: -24, filter: "blur(6px)" }}
            whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "0px 0px -12% 0px" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="group relative grid gap-2 py-6 pl-10 sm:grid-cols-[8rem_1fr] sm:gap-8"
          >
            <span aria-hidden className="absolute left-0 top-8 size-3 -translate-x-1/2 rounded-full border border-cyan bg-space transition-all duration-500 group-hover:scale-150 group-hover:bg-cyan" />
            <p className="font-display text-2xl font-medium tracking-tight text-cyan">{s.time}</p>
            <div className="border-b border-line/60 pb-6 transition-colors group-hover:border-cyan/40">
              <p className="font-display text-xl text-stellar sm:text-2xl">{s.title}</p>
              {s.detail && <p className="mt-2 max-w-2xl text-ice/65">{s.detail}</p>}
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

/** Speakers, grouped by session when the data says so; moderators flagged. */
export function EventSpeakers({ speakers, seed }: { speakers: Speaker[]; seed: string }) {
  const groups: [string, Speaker[]][] = [];
  for (const s of speakers) {
    const key = s.group ?? "";
    const g = groups.find(([k]) => k === key);
    if (g) g[1].push(s); else groups.push([key, [s]]);
  }
  return (
    <section aria-labelledby="speakers-title" className="container-wide py-16">
      <Reveal><h2 id="speakers-title" className="eyebrow mb-10">Speakers · {new Set(speakers.map((s) => s.name)).size}</h2></Reveal>
      <div className="space-y-16">
        {groups.map(([group, list], gi) => (
          <div key={group || gi}>
            {group && (
              <Reveal>
                <h3 className="mb-8 flex items-center gap-4 font-display text-2xl tracking-tight text-stellar">
                  <span className="h-px w-10 bg-cyan" aria-hidden />{group}
                </h3>
              </Reveal>
            )}
            <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
              {list.map((sp, i) => (
                <li key={`${sp.name}-${i}`}>
                  <Reveal delay={(i % 5) * 0.06}>
                    <div className="group relative mx-auto aspect-square w-full max-w-56 rounded-full border border-line bg-gradient-to-b from-navy/60 to-space p-1.5 transition-[border-color,box-shadow] duration-500 hover:border-cyan/70 hover:shadow-[0_0_40px_-8px_rgb(25_217_208/0.55)]">
                      {sp.photo?.url ? (
                        <img src={sp.photo.url} alt={sp.photo.alt} loading="lazy" className="size-full rounded-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
                      ) : (
                        <div className="relative size-full overflow-hidden rounded-full">
                          <Visual media={null} seed={`${seed}-${sp.name}`} variant="orbit" className="absolute inset-0 size-full [&>span]:hidden" />
                          <span aria-hidden className="absolute inset-0 grid place-items-center font-display text-4xl text-stellar/80">
                            {sp.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                          </span>
                        </div>
                      )}
                      {sp.moderator && (
                        <span className="absolute -top-1 left-1/2 inline-flex -translate-x-1/2 whitespace-nowrap items-center gap-1 rounded-full bg-space/80 px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.2em] text-cyan backdrop-blur">
                          <Mic className="size-3" aria-hidden /> Moderator
                        </span>
                      )}
                    </div>
                    <p className="mt-4 text-center font-display text-lg leading-tight text-stellar">{sp.name}</p>
                    {sp.title && <p className="mt-1 text-center text-sm leading-snug text-ice/55">{sp.title}</p>}
                    {sp.isPlaceholder && <PlaceholderBadge className="mt-3" />}
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Organisers, sponsors and partners by tier. */
export function EventPartners({ groups }: { groups: PartnerGroup[] }) {
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="partners-title" className="container-wide py-16">
      <Reveal><h2 id="partners-title" className="eyebrow mb-10">Organisers & partners</h2></Reveal>
      <div className="divide-y divide-line border-y border-line">
        {groups.map((g) => (
          <div key={g.tier} className="grid gap-5 py-8 lg:grid-cols-[16rem_1fr]">
            <p className="font-display text-sm uppercase tracking-[0.2em] text-ice/55">{g.tier}</p>
            <ul className="flex flex-wrap gap-2.5">
              {g.names.map((n, i) => (
                <motion.li
                  key={n}
                  initial={reduce ? false : { opacity: 0, y: 14, scale: 0.94 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, ease: EASE, delay: Math.min(i * 0.03, 0.6) }}
                  className={`rounded-full border px-4 py-2 text-sm transition-colors hover:border-cyan hover:text-stellar ${/ambassadors/i.test(n) ? "border-cyan/60 bg-cyan/10 text-stellar" : "border-line text-ice/80"}`}
                >
                  {n}
                </motion.li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Official links and sources, for the aside. */
export function EventLinks({ links, sources }: { links?: EventLink[]; sources?: EventLink[] }) {
  if (!links?.length && !sources?.length) return null;
  const item = (l: EventLink) => (
    <li key={l.url}>
      <a href={l.url} target="_blank" rel="noreferrer" className="group flex items-center justify-between gap-3 py-3 text-sm text-ice/80 transition-colors hover:text-cyan">
        {l.label}
        <ArrowUpRight className="size-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
      </a>
    </li>
  );
  return (
    <div className="mt-6 border border-line p-6">
      {!!links?.length && (<><p className="eyebrow">Official links</p><ul className="mt-3 divide-y divide-line">{links.map(item)}</ul></>)}
      {!!sources?.length && (<><p className="eyebrow mt-6">Sources</p><ul className="mt-3 divide-y divide-line">{sources.map(item)}</ul></>)}
    </div>
  );
}
