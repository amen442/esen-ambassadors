import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue,
} from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, MapPin, Pause, Play } from "lucide-react";
import type { EventCategory, EventItem } from "@/types/content";
import Visual from "@/components/media/Visual";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import { formatDate } from "@/lib/format";
import { useInView } from "@/hooks/useInView";

type Props = { events: EventItem[]; categories: EventCategory[] };
const EASE = [0.16, 1, 0.3, 1] as const;
const AUTOPLAY_MS = 5200;

/** Wraps an angle to [-180, 180). */
const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

function useRingSize() {
  const [w, setW] = useState(() => (typeof window === "undefined" ? 1280 : window.innerWidth));
  useEffect(() => {
    const on = () => setW(window.innerWidth);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return w < 640 ? { panel: 190, gap: 18 } : w < 1024 ? { panel: 240, gap: 26 } : { panel: 290, gap: 34 };
}

/**
 * Past experiences on a 3D carousel ring (CSS 3D, real images and links).
 * Drag, arrows, keyboard or a click on a side panel rotate the ring; it also turns on its own while visible.
 * The front event is lit; its details animate in below.
 */
export default function PastCarousel({ events, categories }: Props) {
  const n = events.length;
  const reduce = useReducedMotion() ?? false;
  const { panel, gap } = useRingSize();
  const step = 360 / Math.max(n, 1);
  // Radius so that neighbouring panels sit side by side on the ring.
  const radius = Math.round((panel / 2 + gap) / Math.tan(Math.PI / Math.max(n, 3)));

  const [index, setIndex] = useState(0); // unbounded: keeps the rotation continuous
  const active = ((index % n) + n) % n;
  const rotation = useMotionValue(0);
  const dragging = useRef(false);
  const dragBase = useRef(0);

  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, "-10% 0px");
  const [hover, setHover] = useState(false);
  const [paused, setPaused] = useState(reduce);

  // Spin the ring to the target index.
  useEffect(() => {
    if (dragging.current) return;
    const target = -index * step;
    if (reduce) { rotation.set(target); return; }
    const c = animate(rotation, target, { type: "spring", stiffness: 70, damping: 18, mass: 1 });
    return () => c.stop();
  }, [index, step, rotation, reduce]);

  const go = useCallback((delta: number) => setIndex((i) => i + delta), []);
  const goTo = (i: number) => {
    let delta = i - active;
    if (delta > n / 2) delta -= n;
    if (delta < -n / 2) delta += n;
    go(delta);
  };

  // Autoplay while visible, not hovered, not paused.
  useEffect(() => {
    if (paused || hover || !inView || reduce || n < 2) return;
    const id = window.setInterval(() => go(1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, hover, inView, reduce, n, go]);

  // Page scroll gives the ring a living tilt.
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "end start"] });
  const tilt = useSpring(useTransform(scrollYProgress, [0, 0.5, 1], [16, -6, -16]), { stiffness: 80, damping: 20 });

  const current = events[active];
  const category = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  return (
    <div>
      {/* Stage */}
      <motion.div
        ref={stage}
        role="region"
        aria-roledescription="carousel"
        aria-label="Past experiences"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        }}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onPanStart={() => { dragging.current = true; dragBase.current = rotation.get(); }}
        onPan={(_, info) => rotation.set(dragBase.current + info.offset.x * (180 / (radius * Math.PI)))}
        onPanEnd={(_, info) => {
          dragging.current = false;
          const projected = rotation.get() + info.velocity.x * 0.12;
          const target = Math.round(-projected / step);
          if (target === index) {
            animate(rotation, -index * step, { type: "spring", stiffness: 70, damping: 18 });
          } else setIndex(target);
        }}
        className="relative mx-auto touch-pan-y select-none outline-none focus-visible:ring-1 focus-visible:ring-cyan/60"
        style={{ height: panel * 1.33 + 140, perspective: 1700 }}
      >
        {/* Floor glow + orbit */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[radial-gradient(ellipse_50%_60%_at_50%_100%,rgb(25_217_208/0.18),transparent_70%)]" />
        <div aria-hidden className="pointer-events-none absolute bottom-6 left-1/2 h-24 w-[min(90%,60rem)] -translate-x-1/2 rounded-[50%] border border-cyan/15" />

        <motion.div
          className="absolute left-1/2 top-10"
          style={{ width: panel, height: panel * 1.33, marginLeft: -panel / 2, transformStyle: "preserve-3d", rotateX: reduce ? 0 : tilt }}
        >
          <motion.div className="relative size-full" style={{ transformStyle: "preserve-3d", rotateY: rotation, z: -radius }}>
            {events.map((e, i) => (
              <Panel
                key={e.id}
                event={e}
                angle={i * step}
                radius={radius}
                rotation={rotation}
                isActive={i === active}
                onSelect={() => goTo(i)}
              />
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Controls */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
        <button type="button" onClick={() => go(-1)} aria-label="Previous experience" className="grid size-12 place-items-center rounded-full border border-line text-ice transition-colors hover:border-cyan hover:text-cyan"><ArrowLeft className="size-4" aria-hidden /></button>
        <p aria-live="polite" className="min-w-24 text-center font-display text-sm tracking-[0.25em] text-ice/60">
          <span className="text-2xl text-stellar">{String(active + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
        </p>
        <button type="button" onClick={() => go(1)} aria-label="Next experience" className="grid size-12 place-items-center rounded-full border border-line text-ice transition-colors hover:border-cyan hover:text-cyan"><ArrowRight className="size-4" aria-hidden /></button>
        {!reduce && (
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play the rotation" : "Pause the rotation"} className="grid size-12 place-items-center rounded-full border border-line text-ice/70 transition-colors hover:border-cyan hover:text-cyan">
            {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
          </button>
        )}
      </div>
      <div aria-hidden className="mx-auto mt-5 flex max-w-md justify-center gap-1.5">
        {events.map((e, i) => (
          <button key={e.id} type="button" tabIndex={-1} onClick={() => goTo(i)} className={`h-1 rounded-full transition-all duration-500 ${i === active ? "w-10 bg-cyan" : "w-4 bg-ice/20 hover:bg-ice/50"}`} />
        ))}
      </div>

      {/* Details of the front event */}
      <div className="relative mx-auto mt-14 max-w-5xl">
        <AnimatePresence mode="wait">
          <motion.article
            key={current.id}
            initial={reduce ? false : { opacity: 0, y: 30, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? undefined : { opacity: 0, y: -20, filter: "blur(6px)" }}
            transition={{ duration: 0.6, ease: EASE }}
            className="grid gap-10 border-t border-line pt-10 lg:grid-cols-[1.2fr_1fr]"
          >
            <div>
              <p className="eyebrow text-cyan">{current.categoryId != null ? category.get(current.categoryId) : "Experience"}</p>
              <h3 className="mt-4 font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.02] tracking-tight text-stellar">{current.title}</h3>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ice/70">{current.excerpt}</p>
              <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-ice/70">
                <div className="flex items-center gap-2"><CalendarDays className="size-4 text-cyan" aria-hidden /><dt className="sr-only">Date</dt><dd>{formatDate(current.startsAt, current)}</dd></div>
                {current.location && <div className="flex items-center gap-2"><MapPin className="size-4 text-cyan" aria-hidden /><dt className="sr-only">Location</dt><dd>{current.location}</dd></div>}
              </dl>
              <Link to={`/experiences/${current.slug}`} className="group mt-10 inline-flex items-center gap-3 rounded-full bg-stellar px-6 py-3 font-display text-xs uppercase tracking-[0.2em] text-space transition-colors hover:bg-cyan">
                Relive it <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </div>
            <ul className="grid grid-cols-3 content-start gap-3" aria-label="Photos">
              {[current.cover, ...current.gallery].filter((m) => m?.url).slice(0, 6).map((m, k) => (
                <motion.li
                  key={m!.url}
                  initial={reduce ? false : { opacity: 0, scale: 0.85, rotate: k % 2 ? 3 : -3 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.15 + k * 0.06 }}
                >
                  <Link to={`/experiences/${current.slug}`} tabIndex={-1} className="group block overflow-hidden border border-line">
                    <img src={m!.url!} alt={m!.alt} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Panel({ event: e, angle, radius, rotation, isActive, onSelect }: {
  event: EventItem; angle: number; radius: number; rotation: MotionValue<number>; isActive: boolean; onSelect: () => void;
}) {
  // Distance to the front (0 = facing the viewer, 180 = behind): drives light and focus.
  const dist = useTransform(rotation, (r) => Math.abs(wrap(r + angle)) / 180);
  const opacity = useTransform(dist, [0, 0.5, 1], [1, 0.55, 0.18]);
  const filter = useTransform(dist, (d) => `brightness(${1 - d * 0.6}) saturate(${1 - d * 0.5}) blur(${Math.max(0, d - 0.25) * 4}px)`);
  const d = e.startsAt ? new Date(e.startsAt) : null;

  return (
    <motion.div
      className="absolute inset-0"
      style={{ transform: `rotateY(${angle}deg) translateZ(${radius}px)`, opacity, filter }}
    >
      <Link
        to={`/experiences/${e.slug}`}
        draggable={false}
        tabIndex={isActive ? 0 : -1}
        aria-label={e.title}
        onClick={(ev) => { if (!isActive) { ev.preventDefault(); onSelect(); } }}
        className={`group relative block size-full overflow-hidden border transition-[border-color,box-shadow] duration-700 ${isActive ? "border-cyan/70 shadow-[0_0_60px_-10px_rgb(25_217_208/0.6)]" : "border-ice/15"}`}
      >
        <Visual media={e.cover} seed={e.slug} variant="portal" className="pointer-events-none size-full transition-transform duration-[1.2s] ease-[var(--ease-cosmic)] group-hover:scale-105" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-space via-space/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          {d && (
            <p className="font-display leading-none text-stellar">
              <span className="text-4xl font-semibold tracking-tighter">{d.toLocaleDateString("en-GB", { day: "2-digit" })}</span>
              <span className="ml-2 text-xs uppercase tracking-[0.25em] text-cyan">{d.toLocaleDateString("en-GB", { month: "short", year: "numeric" })}</span>
            </p>
          )}
          <p className="mt-3 line-clamp-2 font-display text-lg font-medium leading-tight tracking-tight text-stellar">{e.title}</p>
        </div>
        {e.isPlaceholder && <PlaceholderBadge className="absolute left-3 top-3" />}
        {/* Sheen on the front panel */}
        {isActive && <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-stellar/15 to-transparent motion-safe:animate-[sheen_3.5s_ease-in-out_infinite]" />}
      </Link>
    </motion.div>
  );
}
