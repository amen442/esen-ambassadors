import { useMemo, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform,
} from "framer-motion";
import { ArrowUpRight, Camera, MapPin } from "lucide-react";
import type { ISODate, Media } from "@/types/content";
import Visual from "@/components/media/Visual";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import type { ArtVariant } from "@/components/media/GenerativeArt";

export type TimelineEntry = {
  id: string | number;
  href: string;
  title: string;
  excerpt: string;
  date: ISODate | null;
  seed: string;
  cover: Media | null;
  gallery: Media[];
  /** Small caps label under the big date (category, …). */
  label?: string | null;
  location?: string | null;
  /** Extra element in the date column (status tag, …). */
  tag?: ReactNode;
  /** Left side of the card footer (photo count, date, …). */
  foot?: ReactNode;
  isPlaceholder?: boolean;
};

type Props = {
  entries: TimelineEntry[];
  /** Noun for the header count, e.g. "experiences". */
  noun: string;
  cta?: string;
  artVariant?: ArtVariant;
};

const EASE = [0.16, 1, 0.3, 1] as const;
const yearOf = (d: ISODate | null) => (d ? String(new Date(d).getFullYear()) : "TBA");

/**
 * Time-travel timeline shared by Experiences and Projects: a light spine draws itself with the scroll,
 * years drift in parallax, and every entry swings in from its side with a wiped-in, parallaxed cover,
 * pointer tilt + glare, and a gallery preview that fans out on hover. Entries are expected newest first.
 */
export default function CinematicTimeline({ entries, noun, cta = "Discover", artVariant = "portal" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: root, offset: ["start 75%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 28, restDelta: 0.001 });
  const headTop = useTransform(progress, (v) => `${v * 100}%`);

  const years = useMemo(() => {
    const map = new Map<string, TimelineEntry[]>();
    entries.forEach((e) => map.set(yearOf(e.date), [...(map.get(yearOf(e.date)) ?? []), e]));
    return [...map.entries()];
  }, [entries]);

  const first = entries[entries.length - 1]?.date;
  const last = entries[0]?.date;
  let index = 0;

  return (
    <div ref={root} className="relative pb-10">
      <motion.p
        className="mb-16 font-display text-xs uppercase tracking-[0.3em] text-ice/50"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        {entries.length} {noun}
        {first && last && <> · <span className="text-cyan">{yearOf(first)} → {yearOf(last)}</span></>}
      </motion.p>

      {/* Spine: a faint rail, the lit trail, and the comet head riding the scroll */}
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-4 top-24 w-px bg-ice/10 lg:left-1/2">
        <motion.div style={{ scaleY: reduce ? 1 : progress }} className="absolute inset-0 origin-top bg-gradient-to-b from-cyan via-electric to-cyan/30 shadow-[0_0_14px_rgb(25_217_208/0.55)]" />
        {!reduce && (
          <motion.span style={{ top: headTop }} className="absolute left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-stellar shadow-[0_0_0_4px_rgb(25_217_208/0.25),0_0_28px_8px_rgb(25_217_208/0.55)]" />
        )}
      </div>

      {years.map(([year, list]) => (
        <section key={year} aria-label={year} className="relative">
          <YearMark year={year} count={list.length} reduce={reduce} />
          <ol className="space-y-24 pb-24 sm:space-y-32">
            {list.map((e) => (
              <TimelineItem key={e.id} entry={e} side={index++ % 2 === 0 ? "left" : "right"} reduce={reduce} cta={cta} artVariant={artVariant} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function YearMark({ year, count, reduce }: { year: string; count: number; reduce: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  return (
    <div ref={ref} className="relative mb-16 flex items-center justify-start overflow-hidden pl-12 lg:justify-center lg:pl-0">
      <motion.p
        aria-hidden
        style={reduce ? undefined : { x }}
        className="select-none font-display text-[clamp(5rem,17vw,15rem)] font-semibold leading-none tracking-tighter text-transparent [-webkit-text-stroke:1px_rgb(182_216_255/0.22)]"
      >
        {year}
      </motion.p>
      <motion.span
        initial={reduce ? false : { scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-20% 0px" }}
        transition={{ duration: 0.8, ease: EASE }}
        className="absolute left-4 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan/50 bg-space px-4 py-1.5 font-display text-xs tracking-[0.25em] text-cyan shadow-[0_0_24px_rgb(25_217_208/0.25)] lg:left-1/2"
      >
        {year} · {String(count).padStart(2, "0")}
      </motion.span>
    </div>
  );
}

function TimelineItem({ entry: e, side, reduce, cta, artVariant }: { entry: TimelineEntry; side: "left" | "right"; reduce: boolean; cta: string; artVariant: ArtVariant }) {
  const card = useRef<HTMLLIElement>(null);
  const left = side === "left";

  // Cover parallax inside its frame.
  const { scrollYProgress } = useScroll({ target: card, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-9%", "9%"]);

  // Pointer tilt + glare.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [7, -7]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(px, [0, 1], [-9, 9]), { stiffness: 160, damping: 18 });
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgb(182 216 255 / 0.22), transparent 45%)`;
  const onMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || ev.pointerType === "touch") return;
    const r = ev.currentTarget.getBoundingClientRect();
    px.set((ev.clientX - r.left) / r.width);
    py.set((ev.clientY - r.top) / r.height);
  };
  const onLeave = () => { px.set(0.5); py.set(0.5); };

  const d = e.date ? new Date(e.date) : null;
  const day = d ? d.toLocaleDateString("en-GB", { day: "2-digit" }) : "—";
  const month = d ? d.toLocaleDateString("en-GB", { month: "short" }) : "TBA";
  const thumbs = e.gallery.filter((g) => g.url).slice(0, 3);

  return (
    <li ref={card} className="relative grid items-center gap-8 pl-12 lg:grid-cols-2 lg:gap-24 lg:pl-0">
      {/* Node on the spine, lighting up as the entry arrives */}
      <motion.span
        aria-hidden
        initial={reduce ? false : { scale: 0.3, opacity: 0.3 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ margin: "-45% 0px -45% 0px" }}
        transition={{ duration: 0.5, ease: EASE }}
        className="absolute left-4 top-1/2 z-10 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cyan bg-space shadow-[0_0_18px_4px_rgb(25_217_208/0.5)] lg:left-1/2"
      />

      {/* Date column (opposite side on wide screens) */}
      <motion.div
        initial={reduce ? false : { opacity: 0, x: left ? 60 : -60 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-15% 0px" }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.15 }}
        className={left ? "lg:order-2 lg:text-left" : "lg:order-1 lg:text-right"}
      >
        <p className="font-display leading-none text-stellar">
          <span className="text-[clamp(3.5rem,7vw,6.5rem)] font-semibold tracking-tighter">{day}</span>
          <span className="ml-3 text-2xl uppercase tracking-[0.2em] text-cyan">{month}</span>
        </p>
        {e.label && <p className="mt-4 text-xs uppercase tracking-[0.25em] text-ice/50">{e.label}</p>}
        {e.location && (
          <p className={`mt-2 flex items-center gap-2 text-sm text-ice/60 ${left ? "" : "lg:justify-end"}`}>
            <MapPin className="size-3.5 text-cyan" aria-hidden />{e.location}
          </p>
        )}
        {e.tag && <div className={`mt-3 flex ${left ? "" : "lg:justify-end"}`}>{e.tag}</div>}
      </motion.div>

      {/* Card */}
      <motion.div
        initial={reduce ? false : { opacity: 0, x: left ? -90 : 90, rotateY: left ? 22 : -22 }}
        whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
        viewport={{ once: true, margin: "-12% 0px" }}
        transition={{ duration: 1.3, ease: EASE }}
        style={{ transformPerspective: 1200 }}
        className={left ? "lg:order-1" : "lg:order-2"}
      >
        <motion.div onPointerMove={onMove} onPointerLeave={onLeave} style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 1000 }}>
          <Link to={e.href} className="group relative block overflow-hidden border border-line bg-navy/40 transition-colors duration-500 hover:border-cyan/50">
            {/* Cover: wiped in, then parallaxed */}
            <motion.div
              initial={reduce ? false : { clipPath: left ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" }}
              whileInView={{ clipPath: "inset(0 0% 0 0%)", transitionEnd: { clipPath: "none" } }}
              viewport={{ once: true, margin: "-12% 0px" }}
              transition={{ duration: 1.4, ease: EASE, delay: 0.1 }}
              className="relative aspect-[16/10] overflow-hidden"
            >
              <motion.div style={reduce ? undefined : { y: imgY }} className="absolute inset-[-10%]">
                <Visual media={e.cover} seed={e.seed} variant={artVariant} className="size-full transition-transform duration-[1.4s] ease-[var(--ease-cosmic)] group-hover:scale-[1.06]" />
              </motion.div>
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-space via-space/20 to-transparent" />
              {!reduce && <motion.div aria-hidden style={{ backgroundImage: glare }} className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />}

              {/* Gallery preview: fans out on hover (see globals.css [data-fan]) */}
              {thumbs.length > 0 && (
                <div aria-hidden className="absolute bottom-4 right-4 h-16 w-24">
                  {thumbs.map((t, k) => (
                    <img
                      key={t.url}
                      src={t.url!}
                      alt=""
                      loading="lazy"
                      data-fan={k}
                      className="absolute inset-0 size-full rounded-sm border border-stellar/40 object-cover shadow-xl shadow-black/60 transition-transform duration-700 ease-[var(--ease-cosmic)]"
                      style={{ zIndex: 3 - k, transform: `rotate(${k * 4}deg) translate(${k * 3}px, ${-k * 3}px)`, ["--fan" as string]: `${-k * 38}px`, ["--k" as string]: k }}
                    />
                  ))}
                </div>
              )}
              {e.isPlaceholder && <PlaceholderBadge className="absolute left-4 top-4" />}
            </motion.div>

            <div className="relative p-6 sm:p-8">
              <h3 className="font-display text-2xl font-medium tracking-tight text-stellar transition-colors duration-500 group-hover:text-cyan sm:text-3xl">{e.title}</h3>
              <p className="mt-3 line-clamp-2 text-ice/65">{e.excerpt}</p>
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-5 text-sm">
                <span className="flex items-center gap-2 text-ice/50">{e.foot}</span>
                <span className="flex shrink-0 items-center gap-2 font-display text-xs uppercase tracking-[0.2em] text-stellar">
                  {cta}
                  <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-cyan" aria-hidden />
                </span>
              </div>
            </div>
            {/* Light sweep across the card on hover */}
            <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-stellar/10 to-transparent opacity-0 transition-[left,opacity] duration-1000 ease-[var(--ease-cosmic)] group-hover:left-[120%] group-hover:opacity-100" />
          </Link>
        </motion.div>
      </motion.div>
    </li>
  );
}

/** Footer helper: "3 photos · 25 November 2026". */
export function PhotoFoot({ count, date }: { count: number; date: string }) {
  return (
    <>
      <Camera className="size-4 text-cyan" aria-hidden />
      {count} photo{count === 1 ? "" : "s"} · {date}
    </>
  );
}
