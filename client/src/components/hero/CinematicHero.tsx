import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import { gsap, ScrollTrigger } from "@/animations/gsap";
import { env, type EnvKey } from "@/three/environment/envState";

type Accent = "cyan" | "ice" | "dim" | "outline" | "gradient";
export type HeroLine = string | { text: string; accent?: Accent; indent?: boolean };

type Props = {
  id: string; // id of the <h1>, used by aria-labelledby
  index: string; // chapter number, e.g. "02"
  eyebrow: string;
  lines: HeroLine[];
  uppercase?: boolean;
  lead?: ReactNode;
  /** Right-hand column on wide screens (stats, constellation, …). Fades with the copy. */
  aside?: ReactNode;
  /** Buttons or other actions under the lead. */
  actions?: ReactNode;
  /** Two-line statement revealed mid-scroll, while the camera flies through the scene. */
  statement: [string, string];
  envKey: EnvKey;
  scrollCue?: string;
};

const ACCENT: Record<Accent, string> = {
  cyan: "text-cyan",
  ice: "text-ice",
  dim: "text-ice/55",
  outline: "text-transparent [-webkit-text-stroke:1.5px_var(--color-ice)]",
  gradient: "bg-gradient-to-r from-stellar via-ice to-cyan bg-clip-text text-transparent",
};

/**
 * The home page's cinematic language, for every page: a sticky stage taller than the viewport,
 * headline words flipping up in 3D, copy dissolving on scroll while the site-wide 3D camera
 * pushes into the scene, and a statement surfacing mid-flight. Native scroll drives everything.
 */
export default function CinematicHero({ id, index, eyebrow, lines, uppercase, lead, aside, actions, statement, envKey, scrollCue = "Scroll to dive in" }: Props) {
  const stage = useRef<HTMLElement>(null);
  const reduced = useReducedMotion() ?? false;

  useGSAP(
    () => {
      const q = gsap.utils.selector(stage);
      const words = q("[data-word]");
      const reveals = q("[data-hero-reveal]");

      if (reduced) {
        env.heroIntro = 1;
        env.heroTarget = 0;
        gsap.set([...words, ...reveals, ...q("[data-hero-title]")], { opacity: 1, yPercent: 0, y: 0, rotateX: 0, filter: "none" });
        return;
      }

      // Entrance: the camera arrives from afar while the words flip up.
      env.heroIntro = 0;
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .to(env, { heroIntro: 1, duration: 2.8, ease: "power3.out", onUpdate: () => env.invalidate() }, 0)
        .set(q("[data-hero-title]"), { opacity: 1 }, 0.2)
        .fromTo(words, { yPercent: 115, rotateX: -75, opacity: 0, filter: "blur(10px)" }, { yPercent: 0, rotateX: 0, opacity: 1, filter: "blur(0px)", duration: 1.7, stagger: 0.07 }, 0.2)
        .fromTo(reveals, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.3, stagger: 0.09 }, 0.75);

      // Scroll: progress drives the 3D dolly; once the stage is left, the camera eases back.
      const st = ScrollTrigger.create({
        trigger: stage.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => { env.heroTarget = self.progress; env.invalidate(); },
        onLeave: () => { env.heroTarget = 0; env.invalidate(); },
        onEnterBack: (self) => { env.heroTarget = self.progress; },
      });

      gsap
        .timeline({ scrollTrigger: { trigger: stage.current, start: "top top", end: "bottom bottom", scrub: 0.6 } })
        .to(q("[data-hero-copy]"), { opacity: 0, y: -100, rotateX: 18, filter: "blur(8px)", ease: "none", duration: 0.32 }, 0)
        .to(q("[data-hero-chrome]"), { opacity: 0, ease: "none", duration: 0.12 }, 0)
        .fromTo(q("[data-statement]"), { opacity: 0, scale: 0.86, filter: "blur(14px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", ease: "none", duration: 0.25 }, 0.4)
        .to(q("[data-statement]"), { opacity: 0, scale: 1.1, filter: "blur(6px)", ease: "none", duration: 0.15 }, 0.84);

      return () => {
        st.kill();
        env.heroTarget = 0;
        env.heroIntro = 1;
      };
    },
    { scope: stage, dependencies: [reduced] },
  );

  return (
    <section ref={stage} data-env={envKey} aria-labelledby={id} className={`relative ${reduced ? "" : "h-[200svh]"}`}>
      <div className={reduced ? "relative" : "sticky top-0 h-svh overflow-hidden"}>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-[60%] bg-gradient-to-r from-space/80 via-space/35 to-transparent lg:block" />

        <div data-hero-copy className={`container-wide relative flex flex-col justify-center [perspective:1200px] ${reduced ? "pb-16 pt-36 sm:pt-44" : "h-full pt-20"}`}>
          <div className={aside ? "grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]" : ""}>
            <div>
              <p data-hero-reveal className="eyebrow flex items-center gap-4 opacity-0">
                <span className="text-cyan">{index}</span>
                <span aria-hidden className="h-px w-10 bg-ice/30" />
                {eyebrow}
              </p>
              <h1
                id={id}
                data-hero-title
                className={`mt-8 font-display text-mega font-medium opacity-0 [perspective:900px] ${uppercase ? "uppercase" : ""}`}
              >
                {lines.map((l, i) => {
                  const line = typeof l === "string" ? { text: l } : l;
                  return (
                    <span key={i} className={`block overflow-hidden pb-[0.08em] ${line.indent ? "pl-[10vw]" : ""}`}>
                      {line.text.split(" ").map((w, j) => (
                        <span key={j} className="mr-[0.22em] inline-block last:mr-0">
                          <span data-word className={`inline-block origin-bottom will-change-transform ${line.accent ? ACCENT[line.accent] : ""}`}>{w}</span>
                        </span>
                      ))}
                    </span>
                  );
                })}
              </h1>
              {lead && <div data-hero-reveal className="mt-8 max-w-md text-lg leading-relaxed text-ice/70 opacity-0">{lead}</div>}
              {actions && <div data-hero-reveal className="mt-10 flex flex-wrap gap-3 opacity-0">{actions}</div>}
            </div>
            {aside && <div data-hero-reveal className="opacity-0">{aside}</div>}
          </div>
        </div>

        {!reduced && (
          <>
            <div data-hero-chrome className="pointer-events-none absolute inset-x-0 bottom-0 hidden lg:block">
              <div className="container-wide flex items-end justify-end pb-8">
                <div data-hero-reveal className="flex items-center gap-4 opacity-0">
                  <span className="eyebrow text-ice/45">{scrollCue}</span>
                  <span className="relative block h-12 w-px overflow-hidden bg-ice/15">
                    <span className="absolute inset-x-0 top-0 h-1/2 animate-scroll-cue bg-cyan" />
                  </span>
                </div>
              </div>
            </div>

            <div data-statement aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center px-6 opacity-0">
              <p className="max-w-5xl text-center font-display text-display font-medium uppercase text-stellar [text-shadow:0_0_50px_rgb(8_14_29/0.95)]">
                {statement[0]}
                <br />
                <span className="text-cyan">{statement[1]}</span>
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
