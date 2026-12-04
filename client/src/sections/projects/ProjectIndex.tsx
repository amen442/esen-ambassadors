import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import type { Project } from "@/types/content";
import Visual from "@/components/media/Visual";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import StatusTag from "./StatusTag";
import { pad } from "@/lib/format";

/** Archive-style index; the sticky panel on the right previews the hovered / focused project. */
export default function ProjectIndex({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(projects[0]?.id);
  const current = projects.find((p) => p.id === active) ?? projects[0];

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div>
        <div className="hidden grid-cols-[3rem_minmax(0,1fr)_9rem_9rem] gap-4 border-b border-line pb-3 font-display text-[0.65rem] uppercase tracking-[0.22em] text-ice/40 sm:grid">
          <span>No.</span><span>Initiative</span><span>Category</span><span>Status</span>
        </div>
        <ul>
          {projects.map((p, i) => (
            <li key={p.id} className="border-b border-line">
              <Link
                to={`/projects/${p.slug}`}
                onPointerEnter={() => setActive(p.id)}
                onFocus={() => setActive(p.id)}
                className={`group grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 gap-y-2 py-6 transition-colors sm:grid-cols-[3rem_minmax(0,1fr)_9rem_9rem] sm:items-center ${p.id === current?.id ? "text-cyan" : ""}`}
              >
                <span className="font-display text-xs tracking-[0.2em] text-ice/40">{pad(i + 1)}</span>
                <span className="min-w-0">
                  <span className={`block font-display text-2xl font-medium tracking-tight transition-[color,transform] duration-500 group-hover:translate-x-2 sm:text-3xl ${p.id === current?.id ? "text-cyan" : "text-stellar"}`}>{p.title}</span>
                  <span className="mt-1 block truncate text-sm text-ice/50">{p.summary}</span>
                </span>
                <span className="col-start-2 text-sm text-ice/60 sm:col-start-auto">{p.category ?? "—"}</span>
                <span className="col-start-2 sm:col-start-auto"><StatusTag status={p.status} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <aside aria-hidden className="hidden lg:block">
        <div className="sticky top-28">
          <AnimatePresence mode="wait">
            {current && (
              <motion.div key={current.id} initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}>
                <Visual media={current.cover} seed={current.slug} variant="monolith" className="aspect-[4/5] w-full" />
                <div className="mt-5 flex items-center justify-between">
                  <p className="font-display text-xl text-stellar">{current.title}</p>
                  {current.isPlaceholder && <PlaceholderBadge />}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </aside>
    </div>
  );
}
