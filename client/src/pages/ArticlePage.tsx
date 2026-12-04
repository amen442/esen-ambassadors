import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, Link2 } from "lucide-react";
import Seo from "@/components/seo/Seo";
import Reveal from "@/animations/Reveal";
import Visual from "@/components/media/Visual";
import BackLink from "@/components/content/BackLink";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import { ErrorState, LoadingState } from "@/components/feedback/States";
import { KIND_LABEL } from "@/sections/journal/kinds";
import { contentApi } from "@/services/content";
import { useResource } from "@/hooks/useResource";
import { formatDate, textBlocks } from "@/lib/format";

export default function ArticlePage() {
  const { slug = "" } = useParams();
  const [copied, setCopied] = useState(false);
  const res = useResource(async (s) => {
    const [article, all, categories] = await Promise.all([contentApi.article(slug, s), contentApi.articles(s), contentApi.articleCategories(s)]);
    return { article, related: all.filter((a) => a.id !== article.id).slice(0, 2), category: categories.find((c) => c.id === article.categoryId) };
  }, [slug]);

  if (res.status === "loading") return <div className="container-wide pt-40"><LoadingState /></div>;
  if (res.status === "error") return <div className="container-wide pt-40"><ErrorState asPage error={res.error} onRetry={res.reload} /></div>;
  const { article: a, related, category } = res.data;
  const url = typeof window !== "undefined" ? window.location.href : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="pt-32 sm:pt-40">
      <Seo title={a.title} description={a.excerpt} type="article" />
      <header className="container-wide">
        <BackLink to="/journal" label="Journal" />
        <div className="mx-auto mt-14 max-w-4xl text-center">
          <p className="flex flex-wrap items-center justify-center gap-3 text-xs uppercase tracking-[0.22em]">
            <span className="text-cyan">{KIND_LABEL[a.kind]}</span>
            {category && <span className="text-ice/45">{category.name}</span>}
            {a.isPlaceholder && <PlaceholderBadge />}
          </p>
          <h1 className="mt-6 text-display font-medium">{a.title}</h1>
          <p className="mx-auto mt-8 max-w-2xl text-xl leading-relaxed text-ice/70">{a.excerpt}</p>
          <p className="mt-8 text-sm text-ice/50">
            By <span className="text-stellar">{a.author?.name ?? "Editorial team"}</span>{a.author?.role ? `, ${a.author.role}` : ""} · <time dateTime={a.isPlaceholder ? undefined : a.publishedAt ?? undefined}>{formatDate(a.publishedAt, a)}</time> · {a.readingMinutes} min read
          </p>
        </div>
      </header>

      <Reveal className="container-wide mt-16">
        <Visual media={a.cover} seed={a.slug} variant="wave" eager className="aspect-[21/9] w-full" />
      </Reveal>

      <div className="container-wide mt-16 grid gap-12 lg:grid-cols-[1fr_minmax(0,42rem)_1fr]">
        <aside className="order-2 lg:order-1">
          <div className="flex gap-3 lg:sticky lg:top-28 lg:flex-col">
            <p className="eyebrow hidden lg:block">Share</p>
            <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-ice/80 hover:border-cyan hover:text-cyan">
              {copied ? <Check className="size-4" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
              <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
            </button>
            <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-ice/80 hover:border-cyan hover:text-cyan">
              Share on LinkedIn
            </a>
          </div>
        </aside>
        <div className="order-1 space-y-7 text-lg leading-[1.8] text-ice/80 lg:order-2">
          {textBlocks(a.body).map((b, i) =>
            b.type === "h" ? (
              <h2 key={i} className="pt-6 font-display text-3xl font-medium tracking-tight text-stellar">{b.text}</h2>
            ) : (
              <p key={i} className={i === 0 ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:font-semibold first-letter:leading-[0.85] first-letter:text-cyan" : ""}>{b.text}</p>
            ),
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className="container-wide mt-28 border-t border-line pt-14">
          <h2 id="related" className="eyebrow mb-10">Keep reading</h2>
          <ul className="grid gap-10 md:grid-cols-2">
            {related.map((r) => (
              <li key={r.id}>
                <Link to={`/journal/${r.slug}`} className="group grid grid-cols-[8rem_1fr] gap-6 sm:grid-cols-[12rem_1fr]">
                  <Visual media={r.cover} seed={r.slug} variant="wave" className="aspect-square w-full [&>span]:hidden" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-cyan">{KIND_LABEL[r.kind]}</p>
                    <p className="mt-3 font-display text-2xl font-medium text-stellar group-hover:text-cyan">{r.title}</p>
                    <p className="mt-2 text-sm text-ice/50">{r.readingMinutes} min read</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
