import type { EventCategory, EventItem } from "@/types/content";
import CinematicTimeline, { PhotoFoot } from "@/components/timeline/CinematicTimeline";
import { formatDate } from "@/lib/format";

/** Past experiences on the shared cinematic timeline. */
export default function PastTimeline({ events, categories }: { events: EventItem[]; categories: EventCategory[] }) {
  return (
    <CinematicTimeline
      noun="experiences"
      cta="Relive it"
      entries={events.map((e) => ({
        id: e.id,
        href: `/experiences/${e.slug}`,
        title: e.title,
        excerpt: e.excerpt,
        date: e.startsAt,
        seed: e.slug,
        cover: e.cover,
        gallery: e.gallery,
        label: categories.find((c) => c.id === e.categoryId)?.name,
        location: e.location,
        foot: <PhotoFoot count={e.gallery.length + (e.cover?.url ? 1 : 0)} date={formatDate(e.startsAt, e)} />,
        isPlaceholder: e.isPlaceholder,
      }))}
    />
  );
}
