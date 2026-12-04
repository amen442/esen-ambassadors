import { Link } from "react-router-dom";
import type { Article, ArticleCategory } from "@/types/content";
import Visual from "@/components/media/Visual";
import Reveal from "@/animations/Reveal";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import { formatDate } from "@/lib/format";
import { KIND_LABEL } from "./kinds";

/** Magazine rhythm: every third story opens wide with its image, the others read as typographic entries. */
export default function StoryList({ articles, categories }: { articles: Article[]; categories: ArticleCategory[] }) {
  const cat = (a: Article) => categories.find((c) => c.id === a.categoryId)?.name;
  return (
    <ul className="grid gap-x-10 md:grid-cols-2">
      {articles.map((a, i) => {
        const wide = i % 3 === 0;
        return (
          <li key={a.id} className={`border-t border-line ${wide ? "md:col-span-2" : ""}`}>
            <Reveal y={24}>
              <Link to={`/journal/${a.slug}`} className={`group grid gap-8 py-10 ${wide ? "md:grid-cols-[1.1fr_1fr] md:items-center" : ""}`}>
                {wide && (
                  <div className="overflow-hidden">
                    <Visual media={a.cover} seed={a.slug} variant="wave" className="aspect-[16/10] w-full transition-transform duration-[1.4s] ease-[var(--ease-cosmic)] group-hover:scale-[1.04]" />
                  </div>
                )}
                <div>
                  <p className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em]">
                    <span className="text-cyan">{KIND_LABEL[a.kind]}</span>
                    <span className="text-ice/40">{cat(a)}</span>
                    {a.isPlaceholder && <PlaceholderBadge />}
                  </p>
                  <h3 className={`mt-4 font-display font-medium tracking-tight text-stellar transition-colors group-hover:text-cyan ${wide ? "text-4xl sm:text-5xl" : "text-3xl"}`}>{a.title}</h3>
                  <p className="mt-4 max-w-xl text-ice/65">{a.excerpt}</p>
                  <p className="mt-6 text-sm text-ice/45">
                    {a.author?.name ?? "Editorial team"} · {formatDate(a.publishedAt, a)} · {a.readingMinutes} min read
                  </p>
                </div>
              </Link>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
