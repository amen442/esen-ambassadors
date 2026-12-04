import { Layers } from "lucide-react";
import type { Project } from "@/types/content";
import CinematicTimeline from "@/components/timeline/CinematicTimeline";
import StatusTag from "./StatusTag";
import { formatDate } from "@/lib/format";

/** Projects on the shared cinematic timeline, newest first. */
export default function ProjectTimeline({ projects }: { projects: Project[] }) {
  const sorted = [...projects].sort((a, b) => (b.date ? +new Date(b.date) : -Infinity) - (a.date ? +new Date(a.date) : -Infinity));
  return (
    <CinematicTimeline
      noun="initiatives"
      cta="Explore"
      artVariant="monolith"
      entries={sorted.map((p) => ({
        id: p.id,
        href: `/projects/${p.slug}`,
        title: p.title,
        excerpt: p.summary,
        // Placeholder records carry internal ordering dates only: never display them as real dates.
        date: p.isPlaceholder ? null : p.date,
        seed: p.slug,
        cover: p.cover,
        gallery: p.gallery,
        label: p.category,
        tag: <StatusTag status={p.status} />,
        foot: (
          <>
            <Layers className="size-4 text-cyan" aria-hidden />
            {p.memberIds.length} ambassador{p.memberIds.length === 1 ? "" : "s"} · {formatDate(p.date, p)}
          </>
        ),
        isPlaceholder: p.isPlaceholder,
      }))}
    />
  );
}
