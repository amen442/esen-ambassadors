import { useParams } from "react-router-dom";
import { CalendarDays, MapPin, Tag } from "lucide-react";
import Seo from "@/components/seo/Seo";
import Visual from "@/components/media/Visual";
import Gallery from "@/components/media/Lightbox";
import BackLink from "@/components/content/BackLink";
import RichText from "@/components/content/RichText";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import { ErrorState, LoadingState } from "@/components/feedback/States";
import RegisterButton from "@/sections/events/RegisterButton";
import { EventFigures, EventLinks, EventPartners, EventProgramme, EventSpeakers } from "@/sections/events/EventDetails";
import { contentApi } from "@/services/content";
import { useResource } from "@/hooks/useResource";
import { formatDate, isUpcoming } from "@/lib/format";

export default function EventPage() {
  const { slug = "" } = useParams();
  const res = useResource(async (s) => {
    const [event, categories] = await Promise.all([contentApi.event(slug, s), contentApi.eventCategories(s)]);
    return { event, category: categories.find((c) => c.id === event.categoryId) ?? null };
  }, [slug]);

  if (res.status === "loading") return <div className="container-wide pt-40"><LoadingState /></div>;
  if (res.status === "error") return <div className="container-wide pt-40"><ErrorState asPage error={res.error} onRetry={res.reload} /></div>;
  const { event: e, category } = res.data;
  const upcoming = isUpcoming(e.startsAt);

  return (
    <article>
      <Seo title={e.title} description={e.excerpt} type="article" />
      <header className="relative min-h-[88svh] overflow-hidden">
        <div className="absolute inset-0"><Visual media={e.cover} seed={e.slug} variant="portal" eager className="size-full [&>span]:hidden" /></div>
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-space via-space/55 to-space/10" />
        <div className="container-wide relative flex min-h-[88svh] flex-col justify-end pb-16 pt-32">
          <BackLink to={upcoming ? "/experiences" : "/experiences?when=past"} label="All experiences" />
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <span className="eyebrow text-cyan">{upcoming ? "Upcoming" : "Past"} experience</span>
            {e.isPlaceholder && <PlaceholderBadge />}
          </div>
          <h1 className="mt-6 max-w-5xl text-display font-medium">{e.title}</h1>
          {e.theme && <p className="mt-5 max-w-3xl font-display text-xl italic text-cyan/90 sm:text-2xl">“{e.theme}”</p>}
          <dl className="mt-10 grid max-w-3xl gap-6 border-t border-line pt-6 text-sm sm:grid-cols-3">
            <div className="flex items-start gap-3"><CalendarDays className="mt-0.5 size-4 text-cyan" aria-hidden /><div><dt className="eyebrow">Date</dt><dd className="mt-1 text-stellar">{formatDate(e.startsAt, e)}</dd></div></div>
            <div className="flex items-start gap-3"><MapPin className="mt-0.5 size-4 text-cyan" aria-hidden /><div><dt className="eyebrow">Location</dt><dd className="mt-1 text-stellar">{e.location ?? "To be announced"}</dd></div></div>
            <div className="flex items-start gap-3"><Tag className="mt-0.5 size-4 text-cyan" aria-hidden /><div><dt className="eyebrow">Category</dt><dd className="mt-1 text-stellar">{category?.name ?? "—"}</dd></div></div>
          </dl>
        </div>
      </header>

      {!!e.figures?.length && <EventFigures figures={e.figures} />}

      <div className="container-wide grid gap-16 py-20 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <p className="mb-10 font-display text-2xl leading-snug text-stellar sm:text-3xl">{e.excerpt}</p>
          <RichText text={e.description} />
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="border border-line p-6">
            <p className="eyebrow">{upcoming ? "Take part" : "This experience has ended"}</p>
            <div className="mt-6">{upcoming ? <RegisterButton event={e} /> : <p className="text-sm text-ice/60">Browse the gallery below to relive it.</p>}</div>
          </div>
          <EventLinks links={e.links} sources={e.sources} />
        </aside>
      </div>

      {!!e.programme?.length && <EventProgramme slots={e.programme} />}

      {e.speakers.length > 0 && <EventSpeakers speakers={e.speakers} seed={e.slug} />}

      {!!e.partners?.length && <EventPartners groups={e.partners} />}

      {e.gallery.length > 0 && (
        <section aria-labelledby="gallery-title" className="container-wide py-16">
          <h2 id="gallery-title" className="eyebrow mb-8">Gallery · {e.gallery.length} images</h2>
          <Gallery items={e.gallery} seed={e.slug} title={e.title} />
        </section>
      )}
    </article>
  );
}
