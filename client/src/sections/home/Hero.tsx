import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import Button from "@/components/buttons/Button";
import { site } from "@/config/site";
import { gsap, ScrollTrigger } from "@/animations/gsap";
import { portalState } from "@/three/controllers/portalState";
import { useEnvReady } from "@/three/environment/envState";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import PortalFallback from "./PortalFallback";

const HEADLINE = [["We", "are", "more", "than"], ["a", "community."]];

/**
 * Cinematic hero. The 3D portal lives in the site-wide environment canvas (fixed behind the page);
 * this section only provides the typography, the scroll stage and the [data-env="portal"] mood.
 * Wide screens: asymmetric composition, headline in the left negative space, gate on the right.
 * The stage is taller than the viewport with sticky content: native scrolling drives the dolly.
 */
export default function Hero() {
  const stage = useRef<HTMLElement>(null);
  const reduced = useReducedMotion() ?? false;
  const webgl = useWebGLSupport();
  const envReady = useEnvReady();
  const ready = envReady || !webgl;

  useEffect(() => {
    portalState.reduced = reduced;
  }, [reduced]);

  // Leaving the page resets the portal so a return visit replays the entrance.
  useEffect(
    () => () => {
      portalState.intro = 0;
      portalState.scroll = 0;
      portalState.charge = 0;
    },
    [],
  );

  useGSAP(
    () => {
      const q = gsap.utils.selector(stage);
      if (!ready) return;

      if (reduced) {
        portalState.intro = 1;
        gsap.set(q("[data-hero-reveal], [data-word], #hero-title"), { opacity: 1, yPercent: 0, rotateX: 0, filter: "none" });
      } else {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .to(portalState, { intro: 1, duration: 3.6, ease: "power2.inOut" }, 0)
          .set(q("#hero-title"), { opacity: 1 }, 0.7)
          .fromTo(
            q("[data-word]"),
            { yPercent: 115, rotateX: -70, opacity: 0, filter: "blur(10px)" },
            { yPercent: 0, rotateX: 0, opacity: 1, filter: "blur(0px)", duration: 1.8, stagger: 0.075 },
            0.7,
          )
          .fromTo(q("[data-hero-reveal]"), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1.4, stagger: 0.09 }, 1.4);
      }

      if (reduced) return;

      const st = ScrollTrigger.create({
        trigger: stage.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => void (portalState.scroll = self.progress),
      });

      gsap
        .timeline({ scrollTrigger: { trigger: stage.current, start: "top top", end: "bottom bottom", scrub: 0.6 } })
        .to(q("[data-hero-copy]"), { opacity: 0, y: -90, filter: "blur(6px)", ease: "none", duration: 0.3 }, 0)
        .to(q("[data-hero-chrome]"), { opacity: 0, ease: "none", duration: 0.15 }, 0)
        .fromTo(q("[data-manifesto]"), { opacity: 0, scale: 0.9, filter: "blur(12px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", ease: "none", duration: 0.25 }, 0.42)
        .to(q("[data-manifesto]"), { opacity: 0, scale: 1.08, ease: "none", duration: 0.15 }, 0.85);

      return () => st.kill();
    },
    { scope: stage, dependencies: [ready, reduced] },
  );

  const charge = (on: boolean) =>
    gsap.to(portalState, { charge: on ? 1 : 0, duration: on ? 0.6 : 1.2, ease: on ? "power2.out" : "power2.inOut" });

  const enterUniverse = () => document.getElementById("universe")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });

  return (
    <section ref={stage} data-env="portal" aria-labelledby="hero-title" className={`relative ${reduced ? "h-svh" : "h-[230svh]"}`}>
      <div className="sticky top-0 h-svh overflow-hidden">
        {!webgl && (
          <div className="absolute inset-0 lg:left-[30%]">
            <PortalFallback />
          </div>
        )}

        {/* Legibility: the copy sits in the darker negative space, never on top of the bright core. */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-[62%] bg-gradient-to-r from-space/90 via-space/45 to-transparent lg:block" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-space via-space/75 to-transparent lg:h-[30%] lg:via-space/30" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-space/80 to-transparent" />

        {/* Copy */}
        <div data-hero-copy className="container-wide relative flex h-full items-end pb-[max(5.5rem,11svh)] lg:items-center lg:pb-0">
          <div className="max-w-[46rem] lg:max-w-[min(48vw,52rem)] lg:pt-10">
            <p data-hero-reveal className="eyebrow mb-7 flex items-center gap-3 opacity-0">
              <span className="relative flex size-2">
                <span className="absolute inset-0 rounded-full bg-cyan motion-safe:animate-ping" />
                <span className="relative size-2 rounded-full bg-cyan" />
              </span>
              ESEN Ambassadors <span className="hidden text-ice/40 sm:inline">— Digital cosmic universe</span>
            </p>
            <h1 id="hero-title" className="font-display text-[clamp(2.7rem,4.9vw,6.2rem)] font-medium uppercase leading-[0.9] tracking-[-0.045em] text-stellar opacity-0 [perspective:900px]">
              {HEADLINE.map((line, i) => (
                <span key={i} className="block overflow-hidden pb-[0.07em]">
                  {line.map((word, j) => (
                    <span key={j} className="mr-[0.22em] inline-block last:mr-0">
                      <span data-word className="inline-block origin-bottom will-change-transform">
                        {word === "community." ? (
                          <>
                            <span className="bg-gradient-to-r from-stellar via-ice to-cyan bg-clip-text text-transparent">community</span>
                            <span className="text-cyan">.</span>
                          </>
                        ) : (
                          word
                        )}
                      </span>
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <p data-hero-reveal className="mt-8 max-w-[28rem] text-base leading-relaxed text-ice/75 opacity-0 sm:text-lg">
              {site.statement}
            </p>
            <div data-hero-reveal className="mt-10 flex flex-wrap gap-3 opacity-0">
              <Button size="lg" icon onClick={enterUniverse} onMouseEnter={() => charge(true)} onMouseLeave={() => charge(false)} onFocus={() => charge(true)} onBlur={() => charge(false)}>
                Enter the universe
              </Button>
              <Button to="/about" variant="ghost" size="lg">
                Discover our story
              </Button>
            </div>
          </div>
        </div>

        {/* Chrome: index & scroll cue */}
        <div data-hero-chrome className="pointer-events-none absolute inset-x-0 bottom-0 hidden lg:block">
          <div className="container-wide flex items-end justify-between pb-8">
            <p data-hero-reveal className="eyebrow text-ice/45 opacity-0">N° 01 — The Universe</p>
            <div data-hero-reveal className="flex items-center gap-4 opacity-0">
              <span className="eyebrow text-ice/45">Scroll to enter the portal</span>
              <span className="relative block h-12 w-px overflow-hidden bg-ice/15">
                <span className="absolute inset-x-0 top-0 h-1/2 animate-scroll-cue bg-cyan" />
              </span>
            </div>
          </div>
        </div>

        {/* Revealed while the camera crosses the gate */}
        <div data-manifesto aria-hidden={!reduced} className="pointer-events-none absolute inset-0 grid place-items-center px-6 opacity-0">
          <p className="max-w-5xl text-center font-display text-display font-medium uppercase text-stellar [text-shadow:0_0_50px_rgb(8_14_29/0.95)]">
            One community.
            <br />
            <span className="text-ice">Infinite possibilities.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
