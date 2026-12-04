import { Link, useParams } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Seo from "@/components/seo/Seo";
import Reveal from "@/animations/Reveal";
import Visual from "@/components/media/Visual";
import BackLink from "@/components/content/BackLink";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import { ErrorState, LoadingState } from "@/components/feedback/States";
import { contentApi } from "@/services/content";
import { useResource } from "@/hooks/useResource";

export default function MemberPage() {
  const { slug = "" } = useParams();
  const res = useResource(async (s) => {
    const [member, departments, members] = await Promise.all([contentApi.member(slug, s), contentApi.departments(s), contentApi.members(s)]);
    return { member, department: departments.find((d) => d.id === member.departmentId) ?? null, members };
  }, [slug]);

  if (res.status === "loading") return <div className="container-wide pt-40"><LoadingState /></div>;
  if (res.status === "error") return <div className="container-wide pt-40"><ErrorState asPage error={res.error} onRetry={res.reload} /></div>;

  const { member, department, members } = res.data;
  const peers = members.filter((m) => m.departmentId === member.departmentId && m.id !== member.id).slice(0, 4);
  const index = members.findIndex((m) => m.id === member.id);
  const prev = members[(index - 1 + members.length) % members.length];
  const next = members[(index + 1) % members.length];

  return (
    <>
      <Seo title={member.name} description={`${member.name} — ${member.role}${department ? `, ${department.name}` : ""}. ESEN Ambassadors.`} type="article" />
      <article className="container-wide pt-32 sm:pt-40">
        <BackLink to="/team" label="All ambassadors" />
        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
          <Reveal>
            <div className="relative">
              <Visual media={member.photo} seed={member.slug} variant="portal" eager className="aspect-[4/5] w-full" />
              <span aria-hidden className="absolute -inset-3 -z-10 border border-ice/10" />
            </div>
          </Reveal>
          <div className="lg:pt-10">
            {member.isPlaceholder && <PlaceholderBadge className="mb-6" />}
            <p className="eyebrow text-cyan">{department?.name ?? "Ambassador"}</p>
            <h1 className="mt-5 text-display font-medium">{member.name}</h1>
            <p className="mt-4 font-display text-xl text-ice/80">{member.role}</p>
            {member.bio && <Reveal><p className="mt-10 max-w-xl text-lg leading-relaxed text-ice/70">{member.bio}</p></Reveal>}
            {member.socials.length > 0 ? (
              <ul className="mt-10 flex flex-wrap gap-3">
                {member.socials.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm capitalize text-ice/80 hover:border-cyan hover:text-cyan">
                      {s.network} <ArrowUpRight className="size-3.5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-10 text-sm text-ice/45">Social profiles not provided yet.</p>
            )}
          </div>
        </div>

        {peers.length > 0 && (
          <section aria-labelledby="peers-title" className="mt-28">
            <h2 id="peers-title" className="eyebrow mb-8">Also in {department?.name}</h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {peers.map((p) => (
                <li key={p.id}>
                  <Link to={`/team/${p.slug}`} className="group block">
                    <Visual media={p.photo} seed={p.slug} variant="portal" className="aspect-[4/5] w-full transition-transform duration-700 ease-[var(--ease-cosmic)] group-hover:-translate-y-1" />
                    <p className="mt-4 font-display text-xl text-stellar group-hover:text-cyan">{p.name}</p>
                    <p className="text-sm text-ice/55">{p.role}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav aria-label="Other ambassadors" className="mt-24 grid border-y border-line sm:grid-cols-2">
          {[{ m: prev, l: "Previous" }, { m: next, l: "Next" }].map(({ m, l }, i) => (
            <Link key={l} to={`/team/${m.slug}`} className={`group py-8 ${i ? "border-t border-line text-right sm:border-l sm:border-t-0" : ""}`}>
              <span className="eyebrow">{l}</span>
              <span className="mt-2 block font-display text-2xl text-stellar group-hover:text-cyan sm:text-3xl">{m.name}</span>
            </Link>
          ))}
        </nav>
      </article>
    </>
  );
}
