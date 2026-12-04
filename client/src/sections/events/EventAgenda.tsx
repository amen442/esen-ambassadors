import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { EventCategory, EventItem } from "@/types/content";
import Visual from "@/components/media/Visual";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import Reveal from "@/animations/Reveal";
import { dateParts } from "@/lib/format";

/** Upcoming events as an agenda: oversized date column, title, and a visual that opens on hover. */
export default function EventAgenda({ events, categories }: { events: EventItem[]; categories: EventCategory[] }) {
  const cat = (e: EventItem) => categories.find((c) => c.id === e.categoryId)?.name;
  return (
    <ol className="border-t border-line">
      {events.map((e, i) => {
        const d = dateParts(e.startsAt, e);
        return (
          <li key={e.id} className="border-b border-line">
            <Reveal delay={i * 0.05} y={16}>
              <Link to={`/experiences/${e.slug}`} className="group grid items-center gap-6 py-8 sm:grid-cols-[9rem_minmax(0,1fr)_auto] lg:grid-cols-[11rem_minmax(0,1fr)_18rem_auto] lg:py-10">
                <span className="flex items-baseline gap-3 font-display sm:block">
                  <span className="block text-5xl font-medium leading-none tracking-tight text-stellar lg:text-7xl">{d.day}</span>
                  <span className="block text-xs uppercase tracking-[0.24em] text-cyan sm:mt-3">{d.month} {d.year}</span>
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em] text-ice/50">
                    {cat(e)}
                    {e.isPlaceholder && <PlaceholderBadge />}
                  </span>
                  <span className="mt-3 block font-display text-3xl font-medium tracking-tight text-stellar transition-colors group-hover:text-cyan lg:text-4xl">{e.title}</span>
                  <span className="mt-3 block max-w-xl text-ice/60">{e.excerpt}</span>
                  <span className="mt-3 flex items-center gap-2 text-sm text-ice/50"><MapPin className="size-3.5" aria-hidden />{e.location ?? "Location to be announced"}</span>
                </span>
                <span className="hidden overflow-hidden lg:block">
                  <Visual media={e.cover} seed={e.slug} variant="orbit" className="aspect-[16/10] w-full opacity-50 transition-[clip-path,opacity] duration-700 ease-[var(--ease-cosmic)] [clip-path:inset(0_70%_0_0)] group-hover:opacity-100 group-hover:[clip-path:inset(0_0_0_0)]" />
                </span>
                <ArrowUpRight aria-hidden className="hidden size-6 text-ice/40 transition-[transform,color] duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-cyan sm:block" />
              </Link>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}
