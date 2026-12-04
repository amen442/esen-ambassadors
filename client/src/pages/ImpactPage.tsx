import { useState } from "react";
import Seo from "@/components/seo/Seo";
import CinematicHero from "@/components/hero/CinematicHero";
import Reveal from "@/animations/Reveal";
import Counter from "@/animations/Counter";
import Button from "@/components/buttons/Button";
import PlaceholderNotice from "@/components/feedback/PlaceholderNotice";
import { ErrorState, LoadingState } from "@/components/feedback/States";
import Observatory from "@/sections/impact/Observatory";
import { contentApi } from "@/services/content";
import { useResource } from "@/hooks/useResource";
import { formatDate, pad } from "@/lib/format";

const PRINCIPLES = [
  { t: "Entered by administrators", d: "Figures are typed in the dashboard by an authorised administrator, never generated." },
  { t: "Verified before publication", d: "A figure stays hidden until it has been checked against an event list, a registration file or a partner agreement." },
  { t: "Dated", d: "Every figure carries the date of its last update, so readers know how current it is." },
];

export default function ImpactPage() {
  const res = useResource((s) => contentApi.statistics(s));
  const [active, setActive] = useState(0);

  return (
    <>
      <Seo title="Our Impact" description="The verified impact of ESEN Ambassadors: members, events, projects, participants and partners." />

      <CinematicHero
        id="impact-title"
        index="06"
        eyebrow="Our impact"
        envKey="impact"
        lines={["Measured.", { text: "Never invented.", accent: "dim" }]}
        statement={["Real figures.", "Real impact."]}
        scrollCue="Scroll to enter the observatory"
      />

      <PlaceholderNotice what="indicator set" />

      {res.status === "loading" && <div className="container-wide"><LoadingState rows={5} /></div>}
      {res.status === "error" && <div className="container-wide py-12"><ErrorState error={res.error} onRetry={res.reload} /></div>}
      {res.status === "success" && (
        <>
          <section aria-label="Impact observatory" className="container-wide grid items-center gap-16 py-24 lg:grid-cols-[1.1fr_0.9fr]">
            <Reveal><Observatory stats={res.data} active={active} onActive={setActive} /></Reveal>
            <div aria-live="polite">
              {(() => {
                const s = res.data[active];
                return (
                  <>
                    <p className="eyebrow">Indicator {pad(active + 1)} / {pad(res.data.length)}</p>
                    <p className="mt-6 font-display text-[clamp(4rem,10vw,9rem)] font-medium leading-none tracking-tighter text-stellar">
                      {s.value !== null ? <Counter value={s.value} suffix={s.suffix} /> : <span className="text-transparent [-webkit-text-stroke:1.5px_rgb(182_216_255/0.45)]">TBC</span>}
                    </p>
                    <p className="mt-4 font-display text-3xl text-stellar">{s.label}</p>
                    <p className="mt-3 max-w-sm text-ice/65">{s.description}</p>
                    <p className="mt-6 text-sm text-ice/45">{s.value !== null ? `Last verified: ${formatDate(s.updatedAt)}` : "Awaiting a verified figure from the team."}</p>
                  </>
                );
              })()}
            </div>
          </section>

          <section aria-labelledby="ledger-title" className="container-wide pb-24">
            <h2 id="ledger-title" className="eyebrow mb-6">The ledger</h2>
            <ul className="grid grid-cols-2 border-t border-line lg:grid-cols-5">
              {res.data.map((s, i) => (
                <li key={s.key} className="border-b border-line py-8 pr-4 sm:pr-6 lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0">
                  <button type="button" onClick={() => setActive(i)} className="block w-full text-left">
                    <span className={`block font-display text-5xl font-medium tracking-tight ${i === active ? "text-cyan" : "text-stellar"}`}>
                      {s.value !== null ? <Counter value={s.value} suffix={s.suffix} /> : "—"}
                    </span>
                    <span className="mt-3 block text-sm uppercase tracking-[0.18em] text-ice/60">{s.label}</span>
                    {s.value === null && <span className="mt-2 block text-xs text-ice/40">Not yet verified</span>}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="method-title" className="border-t border-line">
            <div className="container-wide grid gap-16 py-24 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <p className="eyebrow">Method</p>
                <h2 id="method-title" className="mt-6 text-display font-medium">How we count.</h2>
              </div>
              <ol className="space-y-10">
                {PRINCIPLES.map((p, i) => (
                  <li key={p.t} className="grid grid-cols-[3rem_1fr] gap-4">
                    <span className="font-display text-sm text-cyan">{pad(i + 1)}</span>
                    <Reveal><p className="font-display text-2xl text-stellar">{p.t}</p><p className="mt-2 max-w-lg text-ice/65">{p.d}</p></Reveal>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="container-wide flex flex-col items-start justify-between gap-8 border-t border-line py-20 md:flex-row md:items-center">
            <p className="max-w-xl font-display text-3xl leading-tight">Every figure starts with someone who joined.</p>
            <Button to="/join" icon size="lg">Become an ambassador</Button>
          </section>
        </>
      )}
    </>
  );
}
