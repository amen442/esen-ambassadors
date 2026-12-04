import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { EventCategory, EventItem } from "@/types/content";
import Visual from "@/components/media/Visual";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import { formatDate } from "@/lib/format";

/** Past events as a horizontal film strip: native horizontal scroll + snap, with arrow controls. */
export default function PastStrip({ events, categories }: { events: EventItem[]; categories: EventCategory[] }) {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div>
      <div className="mb-6 flex justify-end gap-2">
        <button type="button" onClick={() => scroll(-1)} aria-label="Scroll past events left" className="grid size-11 place-items-center rounded-full border border-line text-ice hover:border-cyan hover:text-cyan"><ArrowLeft className="size-4" aria-hidden /></button>
        <button type="button" onClick={() => scroll(1)} aria-label="Scroll past events right" className="grid size-11 place-items-center rounded-full border border-line text-ice hover:border-cyan hover:text-cyan"><ArrowRight className="size-4" aria-hidden /></button>
      </div>
      <ul ref={track} className="-mx-[clamp(1.25rem,4vw,3.5rem)] flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-[clamp(1.25rem,4vw,3.5rem)] scroll-px-[clamp(1.25rem,4vw,3.5rem)] pb-6 [scrollbar-color:rgb(182_216_255/0.2)_transparent] [scrollbar-width:thin]">
        {events.map((e, i) => (
          <li key={e.id} className="w-[82vw] shrink-0 snap-start sm:w-[46vw] lg:w-[34vw]">
            <Link to={`/experiences/${e.slug}`} className="group block">
              <div className="relative overflow-hidden">
                <Visual media={e.cover} seed={e.slug} variant={i % 2 ? "wave" : "grid"} className="aspect-[4/5] w-full transition-transform duration-1000 ease-[var(--ease-cosmic)] group-hover:scale-[1.04]" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-space via-space/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="text-xs uppercase tracking-[0.2em] text-cyan">{categories.find((c) => c.id === e.categoryId)?.name} · {formatDate(e.startsAt, e)}</p>
                  <p className="mt-3 font-display text-3xl font-medium tracking-tight text-stellar">{e.title}</p>
                  {e.gallery.length > 0 && <p className="mt-2 text-sm text-ice/60">{e.gallery.length} photos</p>}
                </div>
                {e.isPlaceholder && <PlaceholderBadge className="absolute left-4 top-4" />}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
