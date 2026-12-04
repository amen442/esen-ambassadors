import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { GitCommitVertical, LayoutGrid, List } from "lucide-react";
import Seo from "@/components/seo/Seo";
import CinematicHero from "@/components/hero/CinematicHero";
import FilterBar from "@/components/content/FilterBar";
import EmptyState from "@/components/feedback/EmptyState";
import PlaceholderNotice from "@/components/feedback/PlaceholderNotice";
import { ErrorState, LoadingState } from "@/components/feedback/States";
import Button from "@/components/buttons/Button";
import ProjectIndex from "@/sections/projects/ProjectIndex";
import ProjectAtlas from "@/sections/projects/ProjectAtlas";
import ProjectTimeline from "@/sections/projects/ProjectTimeline";
import { STATUS_LABEL } from "@/sections/projects/StatusTag";
import type { ProjectStatus } from "@/types/content";
import { contentApi } from "@/services/content";
import { useResource } from "@/hooks/useResource";

const STATUSES: ProjectStatus[] = ["planned", "in_progress", "completed"];

export default function ProjectsPage() {
  const res = useResource((s) => contentApi.projects(s));
  const [params, setParams] = useSearchParams();
  const v = params.get("view");
  const view = v === "atlas" || v === "index" ? v : "timeline";
  const category = params.get("category") ?? "all";
  const status = params.get("status") ?? "all";
  const set = (k: string, v: string, empty: string) => setParams((p) => { if (v === empty) p.delete(k); else p.set(k, v); return p; }, { replace: true });

  const categories = useMemo(() => (res.status === "success" ? [...new Set(res.data.map((p) => p.category).filter(Boolean))] as string[] : []), [res]);
  const list = useMemo(
    () => (res.status === "success" ? res.data.filter((p) => (category === "all" || p.category === category) && (status === "all" || p.status === status)) : []),
    [res, category, status],
  );

  return (
    <>
      <Seo title="Projects & Initiatives" description="Projects and initiatives built and led by the ESEN Ambassadors community." />

      <CinematicHero
        id="projects-title"
        index="05"
        eyebrow="Projects & initiatives"
        envKey="projects"
        lines={["Initiatives", { text: "in motion.", accent: "dim" }]}
        statement={["Ideas take shape.", "Together."]}
        scrollCue="Scroll to explore the projects"
        aside={
          res.status === "success" ? (
            <div>
              <dl className="grid grid-cols-3 border-t border-line">
                {STATUSES.map((s) => (
                  <div key={s} className="border-r border-line py-5 pr-4 last:border-r-0 [&:not(:first-child)]:pl-4">
                    <dt className="eyebrow text-[0.6rem]">{STATUS_LABEL[s]}</dt>
                    <dd className="mt-3 font-display text-4xl font-medium text-stellar">{String(res.data.filter((p) => p.status === s).length).padStart(2, "0")}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs text-ice/45">Counts of initiatives listed on this page.</p>
            </div>
          ) : undefined
        }
      />

      <PlaceholderNotice what="catalogue" />

      <section aria-label="Projects" className="container-wide pt-14">
        {res.status === "loading" && <LoadingState rows={5} />}
        {res.status === "error" && <ErrorState error={res.error} onRetry={res.reload} />}
        {res.status === "success" && (
          <>
            <div className="mb-12 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-col gap-3 md:flex-row md:flex-wrap">
                <FilterBar label="Filter by category" value={category} onChange={(v) => set("category", v, "all")} options={[{ value: "all", label: "All categories" }, ...categories.map((c) => ({ value: c, label: c }))]} />
                <FilterBar label="Filter by status" value={status} onChange={(v) => set("status", v, "all")} options={[{ value: "all", label: "Any status" }, ...STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))]} />
              </div>
              <div role="group" aria-label="Layout" className="flex rounded-full border border-line p-1">
                {[{ v: "timeline", l: "Timeline", I: GitCommitVertical }, { v: "index", l: "Index", I: List }, { v: "atlas", l: "Atlas", I: LayoutGrid }].map(({ v, l, I }) => (
                  <button key={v} type="button" aria-pressed={view === v} onClick={() => set("view", v, "timeline")} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-display text-xs uppercase tracking-[0.18em] transition-colors ${view === v ? "bg-stellar text-space" : "text-ice/60 hover:text-stellar"}`}>
                    <I className="size-3.5" aria-hidden />{l}
                  </button>
                ))}
              </div>
            </div>
            {list.length === 0 ? (
              <EmptyState title="No initiative matches these filters" action={<Button variant="ghost" size="sm" onClick={() => setParams(view !== "timeline" ? { view } : {}, { replace: true })}>Reset filters</Button>} />
            ) : view === "timeline" ? (
              <ProjectTimeline projects={list} />
            ) : view === "index" ? (
              <ProjectIndex projects={list} />
            ) : (
              <ProjectAtlas projects={list} />
            )}
          </>
        )}
      </section>
    </>
  );
}
