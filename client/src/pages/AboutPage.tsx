import { lazy, Suspense } from "react";
import { useReducedMotion } from "framer-motion";
import Seo from "@/components/seo/Seo";
import CinematicHero from "@/components/hero/CinematicHero";
import Reveal from "@/animations/Reveal";
import ScrubText from "@/animations/ScrubText";
import Button from "@/components/buttons/Button";
import GenerativeArt from "@/components/media/GenerativeArt";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import PlaceholderNotice from "@/components/feedback/PlaceholderNotice";
import { ErrorState, LoadingState } from "@/components/feedback/States";
import ValuesOrbit from "@/sections/about/ValuesOrbit";
import JourneyTimeline from "@/sections/about/JourneyTimeline";
import { contentApi } from "@/services/content";
import { useResource } from "@/hooks/useResource";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";

// The Three.js emblem is code-split: it only loads when the About page renders.
const IdentityEmblem = lazy(() => import("@/sections/about/IdentityEmblem"));

function StaticEmblem() {
  return (
    <div className="absolute inset-0">
      <div aria-hidden className="absolute inset-[8%] rounded-full border border-dashed border-cyan/25 motion-safe:animate-[spin_60s_linear_infinite]" />
      <div aria-hidden className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgb(36_107_206/0.3),transparent_70%)]" />
      <img src="/images/logo-light.webp" alt="ESEN Ambassadors emblem" width={953} height={1024} loading="lazy" className="absolute inset-[22%] m-auto h-[56%] w-auto object-contain" />
    </div>
  );
}

function Chapter({ index, title, children }: { index: string; title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-line pt-10">
      <p className="eyebrow mb-10 flex items-center gap-4"><span className="text-cyan">{index}</span>{title}</p>
      <div>{children}</div>
    </div>
  );
}

export default function AboutPage() {
  const about = useResource((s) => contentApi.about(s));
  const webgl = useWebGLSupport();
  const reduced = useReducedMotion();

  return (
    <>
      <Seo title="About" description="Who ESEN Ambassadors are: mission, vision, values and journey of the community." />

      {/* Opening: monumental type over a slow-turning ring */}
      <CinematicHero
        id="about-title"
        index="02"
        eyebrow="About us"
        envKey="about"
        uppercase
        lines={["More than", { text: "a community.", accent: "outline" }]}
        statement={["Created by students.", "Driven by impact."]}
        scrollCue="Scroll to discover our story"
      />

      <PlaceholderNotice what="story" />

      {about.status === "loading" && <div className="container-wide"><LoadingState /></div>}
      {about.status === "error" && <div className="container-wide py-16"><ErrorState error={about.error} onRetry={about.reload} /></div>}
      {about.status === "success" && (
        <>
          <section className="container-wide py-28 sm:py-36">
            <ScrubText text={about.data.intro} className="max-w-6xl font-display text-[clamp(1.8rem,4vw,3.6rem)] font-medium leading-[1.12] tracking-tight text-stellar" />
          </section>

          <section aria-labelledby="who-title" className="container-wide grid items-start gap-12 pb-28 lg:grid-cols-[1fr_0.8fr]">
            <Chapter index="01" title="Who we are">
              <h2 id="who-title" className="sr-only">Who we are</h2>
              <Reveal><p className="max-w-2xl font-display text-[clamp(1.6rem,2.6vw,2.4rem)] leading-snug text-stellar/90">{about.data.whoWeAre}</p></Reveal>
              {about.data.isPlaceholder && <PlaceholderBadge className="mt-6" />}
            </Chapter>
            <Reveal delay={0.1}>
              <GenerativeArt seed="about-who" variant="monolith" className="aspect-[4/5] w-full" />
            </Reveal>
          </section>

          {/* Mission & vision: two monuments */}
          <section data-env="manifesto" aria-label="Mission and vision" className="border-y border-line">
            <div className="container-wide grid lg:grid-cols-2">
              {[
                { word: "Mission", index: "02", text: about.data.mission },
                { word: "Vision", index: "03", text: about.data.vision },
              ].map((b, i) => (
                <article key={b.word} className={`group relative overflow-hidden pb-40 pt-20 sm:pb-52 sm:pt-28 ${i === 0 ? "lg:border-r lg:border-line lg:pr-14" : "border-t border-line lg:border-t-0 lg:pl-14"}`}>
                  <p aria-hidden className="pointer-events-none absolute -bottom-6 right-0 select-none font-display text-[clamp(6rem,14vw,13rem)] font-semibold leading-none tracking-tighter text-transparent transition-colors duration-1000 [-webkit-text-stroke:1px_rgb(182_216_255/0.12)] group-hover:[-webkit-text-stroke:1px_rgb(25_217_208/0.35)]">
                    {b.word}
                  </p>
                  <p className="eyebrow flex items-center gap-4"><span className="text-cyan">{b.index}</span>Our {b.word.toLowerCase()}</p>
                  <h2 className="mt-6 font-display text-4xl font-medium tracking-tight text-stellar sm:text-5xl">{b.word}</h2>
                  <Reveal><p className="relative mt-8 max-w-lg text-xl leading-relaxed text-ice/75">{b.text}</p></Reveal>
                  {about.data.isPlaceholder && <PlaceholderBadge className="relative mt-6" />}
                </article>
              ))}
            </div>
          </section>

          <section data-env="chapters" aria-labelledby="values-title" className="container-wide py-28 sm:py-36">
            <Reveal><p className="eyebrow flex items-center gap-4"><span className="text-cyan">04</span>Our values</p></Reveal>
            <h2 id="values-title" className="mb-16 mt-6 max-w-3xl text-display font-medium">What holds the universe together.</h2>
            <ValuesOrbit values={about.data.values} />
          </section>

          <section data-env="projects" aria-labelledby="journey-title" className="container-wide py-20">
            <Reveal><p className="eyebrow flex items-center gap-4"><span className="text-cyan">05</span>Our journey</p></Reveal>
            <h2 id="journey-title" className="mb-16 mt-6 max-w-3xl text-display font-medium">A trajectory, not a timeline.</h2>
            <JourneyTimeline items={about.data.journey} />
          </section>

          {/* Identity */}
          <section data-env="join" aria-labelledby="identity-title" className="container-wide grid items-center gap-16 py-28 lg:grid-cols-2">
            <div className="relative mx-auto aspect-square w-full max-w-xl">
              <div aria-hidden className="absolute inset-[6%] rounded-full border border-ice/10" />
              {webgl ? (
                <Suspense fallback={<StaticEmblem />}>
                  <IdentityEmblem reduced={!!reduced} />
                </Suspense>
              ) : (
                <StaticEmblem />
              )}
              {webgl && (
                <p aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 text-center font-display text-[0.65rem] uppercase tracking-[0.3em] text-ice/40">
                  Drag · click to spin
                </p>
              )}
            </div>
            <div>
              <Reveal><p className="eyebrow flex items-center gap-4"><span className="text-cyan">06</span>Our identity</p></Reveal>
              <h2 id="identity-title" className="mt-6 text-display font-medium">
                {["The wolf,", "the stars,", "the school."].map((w, i) => (
                  <Reveal key={w} delay={0.1 + i * 0.12}>
                    <span className={`block ${i === 2 ? "text-cyan" : ""}`}>{w}</span>
                  </Reveal>
                ))}
              </h2>
              <Reveal delay={0.5}><p className="mt-8 max-w-lg text-lg leading-relaxed text-ice/75">{about.data.identity}</p></Reveal>
              {about.data.isPlaceholder && <PlaceholderBadge className="mt-6" />}
              <div className="mt-10 flex flex-wrap gap-3">
                <Button to="/team" icon>Meet the team</Button>
                <Button to="/join" variant="ghost">Join us</Button>
              </div>
            </div>
          </section>
        </>
      )}
    </>
  );
}
