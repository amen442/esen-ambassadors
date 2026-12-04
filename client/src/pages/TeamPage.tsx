import { useDeferredValue, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import CinematicHero from "@/components/hero/CinematicHero";
import FilterBar from "@/components/content/FilterBar";
import SearchField from "@/components/content/SearchField";
import EmptyState from "@/components/feedback/EmptyState";
import PlaceholderNotice from "@/components/feedback/PlaceholderNotice";
import { ErrorState, LoadingState } from "@/components/feedback/States";
import Button from "@/components/buttons/Button";
import Constellation from "@/sections/team/Constellation";
import MemberDirectory from "@/sections/team/MemberDirectory";
import { contentApi } from "@/services/content";
import { useResource } from "@/hooks/useResource";

export default function TeamPage() {
  const res = useResource(async (s) => {
    const [departments, members] = await Promise.all([contentApi.departments(s), contentApi.members(s)]);
    return { departments: departments.sort((a, b) => a.order - b.order), members: members.sort((a, b) => a.order - b.order) };
  });

  // Filters live in the URL: shareable and preserved on back navigation.
  const [params, setParams] = useSearchParams();
  const dept = params.get("department") ?? "all";
  const query = params.get("q") ?? "";
  const deferred = useDeferredValue(query);
  const update = (key: string, value: string, empty: string) =>
    setParams((p) => {
      if (!value || value === empty) p.delete(key);
      else p.set(key, value);
      return p;
    }, { replace: true });

  const filtered = useMemo(() => {
    if (res.status !== "success") return [];
    const { departments, members } = res.data;
    const d = departments.find((x) => x.slug === dept);
    const q = deferred.trim().toLowerCase();
    return members.filter(
      (m) => (!d || m.departmentId === d.id) && (!q || `${m.name} ${m.role}`.toLowerCase().includes(q)),
    );
  }, [res, dept, deferred]);

  return (
    <>
      <Seo title="Team" description="Meet the ambassadors, departments and roles of ESEN Ambassadors." />

      <CinematicHero
        id="team-title"
        index="03"
        eyebrow="Our team"
        envKey="team"
        lines={["The people", "behind the", { text: "portal.", accent: "cyan" }]}
        lead="Every star is an ambassador, every node a department. Select a node to explore it."
        statement={["Many roles.", "One constellation."]}
        scrollCue="Scroll to meet the ambassadors"
        aside={
          <div className="mx-auto w-full max-w-[36rem]">
            {res.status === "success" ? (
              <Constellation departments={res.data.departments} members={res.data.members} active={dept} onSelect={(v) => update("department", v, "all")} />
            ) : (
              <div className="aspect-square w-full animate-pulse rounded-full border border-ice/10" />
            )}
          </div>
        }
      />

      {res.status === "success" && res.data.members.some((m) => m.isPlaceholder) && <PlaceholderNotice what="directory" />}

      <section aria-labelledby="directory-title" className="container-wide pt-16">
        <h2 id="directory-title" className="sr-only">Members directory</h2>
        {res.status === "loading" && <LoadingState rows={6} />}
        {res.status === "error" && <ErrorState error={res.error} onRetry={res.reload} />}
        {res.status === "success" && (
          <>
            <div className="mb-10 grid gap-6 lg:grid-cols-[minmax(0,22rem)_1fr] lg:items-end">
              <SearchField label="Search members" placeholder="Search by name or role" value={query} onChange={(v) => update("q", v, "")} />
              <FilterBar
                label="Filter by department"
                value={dept}
                onChange={(v) => update("department", v, "all")}
                className="lg:justify-end"
                options={[
                  { value: "all", label: "All", count: res.data.members.length },
                  ...res.data.departments.map((d) => ({ value: d.slug, label: d.name, count: res.data.members.filter((m) => m.departmentId === d.id).length })),
                ]}
              />
            </div>
            <p aria-live="polite" className="mb-4 font-display text-xs uppercase tracking-[0.2em] text-ice/45">
              {filtered.length} {filtered.length === 1 ? "ambassador" : "ambassadors"}
            </p>
            {filtered.length ? (
              <MemberDirectory members={filtered} departments={res.data.departments} />
            ) : (
              <EmptyState
                title="No ambassador matches"
                action={<Button variant="ghost" size="sm" onClick={() => setParams({}, { replace: true })}>Reset filters</Button>}
              >
                Try another name, role or department.
              </EmptyState>
            )}
          </>
        )}
      </section>
    </>
  );
}
