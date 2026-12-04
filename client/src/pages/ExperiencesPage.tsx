import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import CinematicHero from "@/components/hero/CinematicHero";
import Reveal from "@/animations/Reveal";
import Visual from "@/components/media/Visual";
import FilterBar from "@/components/content/FilterBar";
import EmptyState from "@/components/feedback/EmptyState";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import PlaceholderNotice from "@/components/feedback/PlaceholderNotice";
import { ErrorState, LoadingState } from "@/components/feedback/States";
import Button from "@/components/buttons/Button";
import EventAgenda from "@/sections/events/EventAgenda";
import PastCarousel from "@/sections/events/PastCarousel";
import RegisterButton from "@/sections/events/RegisterButton";
import { contentApi } from "@/services/content";
import { useResource } from "@/hooks/useResource";
import { formatDate, isUpcoming } from "@/lib/format";

type Tab = "upcoming" | "past";

export default function ExperiencesPage() {
  const res = useResource(async (s) => {
    const [events, categories] = await Promise.all([contentApi.events(s), contentApi.eventCategories(s)]);
    return { events, categories };
  });
  const [params, setParams] = useSearchParams();
  // Open on "Past" while nothing is scheduled, so the page never starts on an empty list.
  const anyUpcoming = res.status === "success" && res.data.events.some((e) => isUpcoming(e.startsAt));
  const defaultTab: Tab = anyUpcoming ? "upcoming" : "past";
  const when = params.get("when");
  const tab: Tab = when === "past" || when === "upcoming" ? when : defaultTab;
  const category = params.get("category") ?? "all";
  const set = (k: string, v: string, empty: string) => setParams((p) => { if (v === empty) p.delete(k); else p.set(k, v); return p; }, { replace: true });

  const groups = useMemo(() => {
    if (res.status !== "success") return { upcoming: [], past: [] };
    const cat = res.data.categories.find((c) => c.slug === category);
    const list = res.data.events.filter((e) => !cat || e.categoryId === cat.id);
    const time = (d: string | null) => (d ? new Date(d).getTime() : Infinity);
    return {
      upcoming: list.filter((e) => isUpcoming(e.startsAt)).sort((a, b) => time(a.startsAt) - time(b.startsAt)),
      past: list.filter((e) => !isUpcoming(e.startsAt)).sort((a, b) => time(b.startsAt) - time(a.startsAt)),
    };
  }, [res, category]);

  const featured = res.status === "success" ? res.data.events.filter((e) => isUpcoming(e.startsAt)).sort((a, b) => +new Date(a.startsAt ?? 0) - +new Date(b.startsAt ?? 0))[0] : undefined;
  const current = groups[tab];

  return (
    <>
      <Seo title="Experiences" description="Upcoming and past events of ESEN Ambassadors: conferences, workshops and community moments." />

      <CinematicHero
        id="experiences-title"
        index="04"
        eyebrow="Events & experiences"
        envKey="events"
        uppercase
        lines={["Moments", { text: "that shape us.", accent: "ice", indent: true }]}
        statement={["Every event,", "a new orbit."]}
        scrollCue="Scroll to explore the agenda"
      />

      {/* Featured: the next event in a cinematic frame */}
      {featured && (
        <section aria-labelledby="featured-title" className="container-wide pb-20">
          <Reveal>
            <article className="group relative grid overflow-hidden border border-line lg:grid-cols-[1.4fr_1fr]">
              <Link to={`/experiences/${featured.slug}`} tabIndex={-1} aria-hidden className="relative block overflow-hidden">
                <Visual media={featured.cover} seed={featured.slug} variant="portal" eager className="aspect-[16/10] size-full transition-transform duration-[1.6s] ease-[var(--ease-cosmic)] group-hover:scale-[1.03] lg:aspect-auto lg:min-h-[30rem]" />
              </Link>
              <div className="flex flex-col justify-between gap-10 p-8 sm:p-12">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="eyebrow text-cyan">Next experience</p>
                    {featured.isPlaceholder && <PlaceholderBadge />}
                  </div>
                  <h2 id="featured-title" className="mt-6 font-display text-4xl font-medium tracking-tight sm:text-5xl">
                    <Link to={`/experiences/${featured.slug}`} className="hover:text-cyan">{featured.title}</Link>
                  </h2>
                  <p className="mt-5 text-ice/70">{featured.excerpt}</p>
                </div>
                <div>
                  <dl className="grid grid-cols-2 gap-6 border-t border-line pt-6 text-sm">
                    <div><dt className="eyebrow">Date</dt><dd className="mt-2 text-stellar">{formatDate(featured.startsAt, featured)}</dd></div>
                    <div><dt className="eyebrow">Location</dt><dd className="mt-2 text-stellar">{featured.location ?? "To be announced"}</dd></div>
                  </dl>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Button to={`/experiences/${featured.slug}`} variant="ghost">View details</Button>
                    <RegisterButton event={featured} />
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        </section>
      )}

      {res.status === "success" && res.data.events.some((e) => e.isPlaceholder) && <PlaceholderNotice what="programme" />}

      <section aria-label="All events" className="container-wide pt-16">
        {res.status === "loading" && <LoadingState rows={4} />}
        {res.status === "error" && <ErrorState error={res.error} onRetry={res.reload} />}
        {res.status === "success" && (
          <>
            <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div role="tablist" aria-label="Event period" className="flex gap-8">
                {(["upcoming", "past"] as Tab[]).map((t) => (
                  <button
                    key={t}
                    role="tab"
                    id={`tab-${t}`}
                    aria-selected={tab === t}
                    aria-controls="events-panel"
                    onClick={() => set("when", t, defaultTab)}
                    className={`relative pb-3 font-display text-3xl font-medium capitalize tracking-tight transition-colors sm:text-5xl ${tab === t ? "text-stellar" : "text-ice/30 hover:text-ice/70"}`}
                  >
                    {t}
                    <sup className="ml-2 text-sm text-cyan">{groups[t].length}</sup>
                    <span aria-hidden className={`absolute inset-x-0 bottom-0 h-px origin-left bg-cyan transition-transform duration-700 ${tab === t ? "scale-x-100" : "scale-x-0"}`} />
                  </button>
                ))}
              </div>
              <FilterBar
                label="Filter by category"
                value={category}
                onChange={(v) => set("category", v, "all")}
                options={[{ value: "all", label: "All categories" }, ...res.data.categories.map((c) => ({ value: c.slug, label: c.name }))]}
              />
            </div>
            <div id="events-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
              {current.length === 0 ? (
                <EmptyState title={tab === "upcoming" ? "No upcoming event in this category" : "No past event in this category"}>
                  New experiences are announced here as soon as they are confirmed.
                </EmptyState>
              ) : tab === "upcoming" ? (
                <EventAgenda events={current} categories={res.data.categories} />
              ) : (
                <PastCarousel events={current} categories={res.data.categories} />
              )}
            </div>
          </>
        )}
      </section>
    </>
  );
}
