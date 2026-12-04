import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import CinematicHero from "@/components/hero/CinematicHero";
import Visual from "@/components/media/Visual";
import FilterBar from "@/components/content/FilterBar";
import EmptyState from "@/components/feedback/EmptyState";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import PlaceholderNotice from "@/components/feedback/PlaceholderNotice";
import { ErrorState, LoadingState } from "@/components/feedback/States";
import Button from "@/components/buttons/Button";
import StoryList from "@/sections/journal/StoryList";
import { KIND_LABEL } from "@/sections/journal/kinds";
import type { ArticleKind } from "@/types/content";
import { contentApi } from "@/services/content";
import { useResource } from "@/hooks/useResource";
import { formatDate } from "@/lib/format";

export default function JournalPage() {
  const res = useResource(async (s) => {
    const [articles, categories] = await Promise.all([contentApi.articles(s), contentApi.articleCategories(s)]);
    articles.sort((a, b) => +new Date(b.publishedAt ?? 0) - +new Date(a.publishedAt ?? 0));
    return { articles, categories };
  });
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "all";
  const kind = params.get("type") ?? "all";
  const set = (k: string, v: string) => setParams((p) => { if (v === "all") p.delete(k); else p.set(k, v); return p; }, { replace: true });

  const featured = res.status === "success" ? res.data.articles.find((a) => a.featured) ?? res.data.articles[0] : undefined;
  const filtered = useMemo(() => {
    if (res.status !== "success") return [];
    const cat = res.data.categories.find((c) => c.slug === category);
    const unfiltered = category === "all" && kind === "all";
    return res.data.articles.filter((a) => (!unfiltered || a.id !== featured?.id) && (!cat || a.categoryId === cat.id) && (kind === "all" || a.kind === kind));
  }, [res, category, kind, featured]);
  const kinds = res.status === "success" ? ([...new Set(res.data.articles.map((a) => a.kind))] as ArticleKind[]) : [];

  return (
    <>
      <Seo title="Journal" description="Articles, interviews, news and community stories from ESEN Ambassadors." />

      {/* Masthead */}
      <CinematicHero
        id="journal-title"
        index="07"
        eyebrow="Journal"
        envKey="journal"
        lines={["Stories from", { text: "the universe.", accent: "cyan" }]}
        lead={<span className="text-xs uppercase tracking-[0.22em] text-ice/50">Articles · Interviews · News · Stories — {res.status === "success" ? `${res.data.articles.length} entries` : "—"}</span>}
        statement={["Every voice", "leaves a trace."]}
        scrollCue="Scroll to read"
      />

      <PlaceholderNotice what="editorial selection" />

      {res.status === "loading" && <div className="container-wide"><LoadingState rows={4} /></div>}
      {res.status === "error" && <div className="container-wide py-12"><ErrorState error={res.error} onRetry={res.reload} /></div>}
      {res.status === "success" && (
        <>
          {featured && (
            <section aria-labelledby="cover-story" className="container-wide py-16">
              <Link to={`/journal/${featured.slug}`} className="group grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:items-end">
                <div className="relative overflow-hidden">
                  <Visual media={featured.cover} seed={featured.slug} variant="portal" eager className="aspect-[4/3] w-full transition-transform duration-[1.6s] ease-[var(--ease-cosmic)] group-hover:scale-[1.03]" />
                  <span className="absolute left-5 top-5 rounded-full bg-stellar px-3 py-1 font-display text-[0.6rem] uppercase tracking-[0.2em] text-space">Cover story</span>
                </div>
                <div className="lg:pb-6">
                  <p className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em]">
                    <span className="text-cyan">{KIND_LABEL[featured.kind]}</span>
                    {featured.isPlaceholder && <PlaceholderBadge />}
                  </p>
                  <h2 id="cover-story" className="mt-5 text-display font-medium transition-colors group-hover:text-cyan">{featured.title}</h2>
                  <p className="mt-6 text-lg text-ice/70">{featured.excerpt}</p>
                  <p className="mt-8 text-sm text-ice/45">{featured.author?.name} · {formatDate(featured.publishedAt, featured)} · {featured.readingMinutes} min read</p>
                </div>
              </Link>
            </section>
          )}

          <section aria-labelledby="latest" className="container-wide pt-10">
            <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <h2 id="latest" className="font-display text-4xl font-medium tracking-tight">Latest</h2>
              <div className="flex flex-col gap-3 md:flex-row">
                <FilterBar label="Filter by type" value={kind} onChange={(v) => set("type", v)} options={[{ value: "all", label: "All types" }, ...kinds.map((k) => ({ value: k, label: KIND_LABEL[k] }))]} />
                <FilterBar label="Filter by category" value={category} onChange={(v) => set("category", v)} options={[{ value: "all", label: "All categories" }, ...res.data.categories.map((c) => ({ value: c.slug, label: c.name }))]} />
              </div>
            </div>
            {filtered.length ? (
              <StoryList articles={filtered} categories={res.data.categories} />
            ) : (
              <EmptyState title="No story matches these filters" action={<Button variant="ghost" size="sm" onClick={() => setParams({}, { replace: true })}>Reset filters</Button>} />
            )}
          </section>
        </>
      )}
    </>
  );
}
