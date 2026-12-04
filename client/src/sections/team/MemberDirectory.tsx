import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Department, Member } from "@/types/content";
import Visual from "@/components/media/Visual";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import { pad } from "@/lib/format";

type Props = { members: Member[]; departments: Department[] };

/**
 * Editorial directory: one row per member. On pointer devices a portrait floats next to the
 * cursor while hovering a row; on touch screens a small portrait sits in the row.
 */
export default function MemberDirectory({ members, departments }: Props) {
  const list = useRef<HTMLUListElement>(null);
  const [hovered, setHovered] = useState<Member | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 28 });
  const sy = useSpring(y, { stiffness: 220, damping: 28 });
  const deptName = (m: Member) => departments.find((d) => d.id === m.departmentId)?.name ?? "—";

  const onMove = (e: React.PointerEvent) => {
    const r = list.current!.getBoundingClientRect();
    x.set(e.clientX - r.left + 28);
    y.set(e.clientY - r.top - 120);
  };

  return (
    <div className="relative">
      <ul ref={list} onPointerMove={onMove} onPointerLeave={() => setHovered(null)} className="border-t border-line">
        {members.map((m, i) => (
          <li key={m.id} className="border-b border-line">
            <Link
              to={`/team/${m.slug}`}
              onPointerEnter={() => setHovered(m)}
              onFocus={() => setHovered(null)}
              className="group grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 py-5 sm:grid-cols-[4rem_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)_auto] sm:py-7"
            >
              <span className="font-display text-xs tracking-[0.2em] text-ice/40 sm:hidden">
                <Visual media={m.photo} seed={m.slug} variant="portal" className="size-12 rounded-full [&_span]:hidden" />
              </span>
              <span className="hidden font-display text-xs tracking-[0.2em] text-ice/40 sm:block">{pad(i + 1)}</span>
              <span className="min-w-0">
                <span className="block truncate font-display text-2xl font-medium tracking-tight text-stellar transition-[color,transform] duration-500 ease-[var(--ease-cosmic)] group-hover:translate-x-2 group-hover:text-cyan sm:text-4xl">
                  {m.name}
                </span>
                <span className="mt-1 block text-sm text-ice/55 sm:hidden">{m.role} · {deptName(m)}</span>
              </span>
              <span className="hidden text-ice/70 sm:block">{m.role}</span>
              <span className="hidden items-center gap-3 text-sm text-ice/50 sm:flex">
                {deptName(m)}
                {m.isPlaceholder && <PlaceholderBadge />}
              </span>
              <ArrowUpRight aria-hidden className="size-5 text-ice/40 transition-[transform,color] duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-cyan" />
            </Link>
          </li>
        ))}
      </ul>

      {/* Floating portrait (fine pointers only) */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            key="preview"
            aria-hidden
            initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{ x: sx, y: sy }}
            className="pointer-events-none absolute left-0 top-0 z-10 hidden w-56 [@media(pointer:fine)]:lg:block"
          >
            <Visual media={hovered.photo} seed={hovered.slug} variant="portal" className="aspect-[4/5] w-full border border-ice/15 shadow-2xl shadow-black/60" />
            <p className="mt-2 font-display text-xs uppercase tracking-[0.2em] text-cyan">{hovered.role}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
