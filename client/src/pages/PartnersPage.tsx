import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Seo from "@/components/seo/Seo";
import CinematicHero from "@/components/hero/CinematicHero";
import FilterBar from "@/components/content/FilterBar";
import Button from "@/components/buttons/Button";
import EmptyState from "@/components/feedback/EmptyState";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import PlaceholderNotice from "@/components/feedback/PlaceholderNotice";
import { ErrorState, LoadingState } from "@/components/feedback/States";
import type { Partner } from "@/types/content";
import { contentApi } from "@/services/content";
import { useResource } from "@/hooks/useResource";

function Monogram({ name, placeholder }: { name: string; placeholder?: boolean }) {
  // Placeholder partners show "LOGO": initials of a generic name would read like a real brand mark.
  const initials = placeholder ? "LOGO" : (name.match(/\b[A-Za-z]/g) ?? ["?"]).join("").slice(0, 2).toUpperCase();
  return (
    <span className="grid size-24 place-items-center rounded-full border border-dashed border-ice/25 font-display text-lg tracking-[0.2em] text-ice/60 transition-colors duration-500 group-hover:border-cyan group-hover:text-cyan">
      {initials}
    </span>
  );
}

function PartnerCell({ p }: { p: Partner }) {
  const body = (
    <>
      <div className="flex h-full flex-col items-center justify-center gap-5 p-8 transition-[transform,opacity] duration-700 ease-[var(--ease-cosmic)] group-hover:-translate-y-6 group-hover:opacity-30 group-focus-visible:-translate-y-6 group-focus-visible:opacity-30">
        {p.logo?.url ? (
          <img src={p.logo.url} alt={`${p.name} logo`} loading="lazy" className="max-h-16 w-auto max-w-[70%] object-contain opacity-70 grayscale transition duration-500 group-hover:opacity-100 group-hover:grayscale-0" />
        ) : (
          <Monogram name={p.name} placeholder={p.isPlaceholder} />
        )}
        <span className="font-display text-sm tracking-wide text-ice/70">{p.name}</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 translate-y-full p-6 transition-transform duration-700 ease-[var(--ease-cosmic)] group-hover:translate-y-0 group-focus-visible:translate-y-0">
        <p className="text-xs uppercase tracking-[0.2em] text-cyan">{p.category}</p>
        <p className="mt-2 text-sm text-ice/80">{p.description ?? "Description to be provided."}</p>
        <p className="mt-3 inline-flex items-center gap-1 text-xs text-ice/50">{p.website ? <>Visit website <ArrowUpRight className="size-3" aria-hidden /></> : "Website not provided"}</p>
      </div>
      {p.isPlaceholder && <PlaceholderBadge className="absolute left-4 top-4" />}
    </>
  );
  const cls = "group relative block aspect-square overflow-hidden outline-offset-[-2px] transition-colors duration-500 hover:bg-navy/60";
  return p.website ? (
    <a href={p.website} target="_blank" rel="noopener noreferrer" className={cls} aria-label={`${p.name} — visit website`}>{body}</a>
  ) : (
    // Not a link: focusable so keyboard users can reveal the description too.
    <div tabIndex={0} className={cls} aria-label={`${p.name}. ${p.description ?? ""}`}>{body}</div>
  );
}

export default function PartnersPage() {
  const res = useResource((s) => contentApi.partners(s));
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "all";
  const categories = useMemo(() => (res.status === "success" ? ([...new Set(res.data.map((p) => p.category).filter(Boolean))] as string[]) : []), [res]);
  const list = res.status === "success" ? res.data.filter((p) => category === "all" || p.category === category) : [];
  const names = res.status === "success" ? res.data.map((p) => p.name) : [];

  return (
    <>
      <Seo title="Partners" description="Official partners and collaborators of ESEN Ambassadors." />

      <CinematicHero
        id="partners-title"
        index="08"
        eyebrow="Partners"
        envKey="partners"
        uppercase
        lines={["Built", { text: "together.", accent: "ice" }]}
        lead="The organisations that open doors, share expertise and make our initiatives possible."
        statement={["Stronger", "together."]}
        scrollCue="Scroll to meet our partners"
      />
      {names.length > 0 && (
        <section aria-hidden className="overflow-hidden pb-16">
          <div className="flex select-none border-y border-line py-6 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 animate-[marquee_45s_linear_infinite] items-center gap-12 pr-12 motion-reduce:animate-none">
                {names.map((n, i) => (
                  <span key={i} className="flex items-center gap-12 whitespace-nowrap font-display text-5xl font-medium tracking-tight text-ice/20 sm:text-7xl">
                    {n}<span className="size-2 rounded-full bg-cyan/60" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      <PlaceholderNotice what="partner wall" />

      <section aria-label="Partner logos" className="container-wide pt-16">
        {res.status === "loading" && <LoadingState rows={3} />}
        {res.status === "error" && <ErrorState error={res.error} onRetry={res.reload} />}
        {res.status === "success" && (
          <>
            <FilterBar className="mb-10" label="Filter by category" value={category} onChange={(v) => setParams(v === "all" ? {} : { category: v }, { replace: true })} options={[{ value: "all", label: "All partners" }, ...categories.map((c) => ({ value: c, label: c }))]} />
            {list.length ? (
              <ul className="grid grid-cols-2 border-l border-t border-line md:grid-cols-3 lg:grid-cols-4">
                {list.map((p) => (
                  <li key={p.id} className="border-b border-r border-line"><PartnerCell p={p} /></li>
                ))}
              </ul>
            ) : (
              <EmptyState title="No partner in this category yet" />
            )}
          </>
        )}
      </section>

      <section aria-labelledby="become" className="container-wide mt-32">
        <div className="relative overflow-hidden border border-line px-8 py-20 text-center sm:px-16">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_120%,rgb(36_107_206/0.3),transparent)]" />
          <p className="eyebrow relative">Partnerships</p>
          <h2 id="become" className="relative mx-auto mt-6 max-w-3xl text-display font-medium">Shape what comes next, with us.</h2>
          <p className="relative mx-auto mt-6 max-w-xl text-ice/70">Sponsor an event, mentor a project or open opportunities to the community.</p>
          <div className="relative mt-10 flex justify-center">
            <Button to="/contact?topic=partnership" icon size="lg">Become a partner</Button>
          </div>
        </div>
      </section>
    </>
  );
}
