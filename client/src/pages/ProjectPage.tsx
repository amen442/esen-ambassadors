import { Link, useParams } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Seo from "@/components/seo/Seo";
import Reveal from "@/animations/Reveal";
import Visual from "@/components/media/Visual";
import Gallery from "@/components/media/Lightbox";
import BackLink from "@/components/content/BackLink";
import RichText from "@/components/content/RichText";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import { ErrorState, LoadingState } from "@/components/feedback/States";
import { STATUS_LABEL } from "@/sections/projects/StatusTag";
import type { ProjectStatus } from "@/types/content";
import { contentApi } from "@/services/content";
import { useResource } from "@/hooks/useResource";
import { formatDate } from "@/lib/format";

const STEPS: ProjectStatus[] = ["planned", "in_progress", "completed"];

export default function ProjectPage() {
  const { slug = "" } = useParams();
  const res = useResource(async (s) => {
    const [project, members] = await Promise.all([contentApi.project(slug, s), contentApi.members(s)]);
    return { project, team: members.filter((m) => project.memberIds.includes(m.id)) };
  }, [slug]);

  if (res.status === "loading") return <div className="container-wide pt-40"><LoadingState /></div>;
  if (res.status === "error") return <div className="container-wide pt-40"><ErrorState asPage error={res.error} onRetry={res.reload} /></div>;
  const { project: p, team } = res.data;
  const stepIndex = STEPS.indexOf(p.status);

  return (
    <article className="pt-32 sm:pt-40">
      <Seo title={p.title} description={p.summary} type="article" />
      <div className="container-wide">
        <BackLink to="/projects" label="All initiatives" />
        <header className="mt-12 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="eyebrow text-cyan">{p.category}</span>
              {p.isPlaceholder && <PlaceholderBadge />}
            </div>
            <h1 className="mt-6 text-mega font-medium">{p.title}</h1>
          </div>
          <p className="text-xl leading-relaxed text-ice/75">{p.summary}</p>
        </header>

        {/* Status progression */}
        <ol aria-label="Project status" className="mt-14 grid grid-cols-3 border-t border-line">
          {STEPS.map((s, i) => {
            const reached = i <= stepIndex;
            return (
              <li key={s} aria-current={i === stepIndex ? "step" : undefined} className="relative pt-6">
                <span aria-hidden className={`absolute left-0 right-0 top-[-1px] h-px origin-left transition-transform duration-1000 ${reached ? "scale-x-100 bg-cyan" : "scale-x-0"}`} />
                <span className={`font-display text-xs uppercase tracking-[0.2em] ${reached ? "text-cyan" : "text-ice/35"}`}>{String(i + 1).padStart(2, "0")} · {STATUS_LABEL[s]}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <Reveal className="container-wide mt-16">
        <Visual media={p.cover} seed={p.slug} variant="monolith" eager className="aspect-[21/9] w-full" />
      </Reveal>

      <div className="container-wide grid gap-16 py-20 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <RichText text={p.description} />
        <aside className="space-y-10 lg:sticky lg:top-28 lg:self-start">
          <dl className="space-y-5 border-t border-line pt-6 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-ice/50">Status</dt><dd className="text-stellar">{STATUS_LABEL[p.status]}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ice/50">Date</dt><dd className="text-stellar">{formatDate(p.date, p)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ice/50">Category</dt><dd className="text-stellar">{p.category ?? "—"}</dd></div>
          </dl>
          <div>
            <p className="eyebrow mb-4">Team</p>
            {team.length ? (
              <ul className="space-y-3">
                {team.map((m) => (
                  <li key={m.id}><Link to={`/team/${m.slug}`} className="flex items-center justify-between text-stellar hover:text-cyan"><span>{m.name}</span><span className="text-xs text-ice/45">{m.role}</span></Link></li>
                ))}
              </ul>
            ) : <p className="text-sm text-ice/50">Team to be announced.</p>}
          </div>
          <div>
            <p className="eyebrow mb-4">Links</p>
            {p.links.length ? (
              <ul className="space-y-2">{p.links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-stellar hover:text-cyan">{l.label}<ArrowUpRight className="size-3.5" aria-hidden /></a></li>)}</ul>
            ) : <p className="text-sm text-ice/50">No external link yet.</p>}
          </div>
        </aside>
      </div>

      {p.gallery.length > 0 && (
        <section aria-labelledby="pgallery" className="container-wide pb-10">
          <h2 id="pgallery" className="eyebrow mb-8">Gallery</h2>
          <Gallery items={p.gallery} seed={p.slug} title={p.title} />
        </section>
      )}
    </article>
  );
}
