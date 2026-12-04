import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import { gsap } from "@/animations/gsap";
import type { Milestone } from "@/types/content";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";

/** Milestones on a beam of light that draws itself as the section scrolls into view. */
export default function JourneyTimeline({ items }: { items: Milestone[] }) {
  const root = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useGSAP(
    () => {
      if (reduce) return;
      const mm = gsap.matchMedia();
      const beam = (axis: "scaleX" | "scaleY") => () => {
        gsap.fromTo("[data-beam]", { [axis]: 0 }, {
          [axis]: 1, ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 75%", end: "bottom 60%", scrub: 0.5 },
        });
      };
      mm.add("(min-width: 1024px)", beam("scaleX"));
      mm.add("(max-width: 1023px)", beam("scaleY"));
      gsap.utils.toArray<HTMLElement>("[data-milestone]").forEach((el) => {
        gsap.fromTo(el, { opacity: 0.25 }, { opacity: 1, scrollTrigger: { trigger: el, start: "top 75%", end: "top 55%", scrub: true } });
      });
    },
    { scope: root, dependencies: [items.length, reduce] },
  );

  return (
    <div ref={root} className="relative">
      {/* beam: vertical on mobile, horizontal on desktop */}
      <div aria-hidden className="absolute bottom-0 left-[7px] top-0 w-px bg-ice/10 lg:bottom-auto lg:left-0 lg:right-0 lg:top-[7px] lg:h-px lg:w-auto">
        <div data-beam className="size-full origin-top bg-gradient-to-b from-cyan via-electric to-ice/20 lg:origin-left lg:bg-gradient-to-r" />
      </div>
      <ol className="grid gap-12 lg:grid-cols-4 lg:gap-8">
        {items.map((m) => (
          <li key={m.id} data-milestone className="relative pl-10 lg:pl-0 lg:pt-12">
            <span aria-hidden className="absolute left-0 top-1 size-[15px] rounded-full border border-cyan bg-space shadow-[0_0_14px_2px_rgb(25_217_208/0.4)] lg:top-0" />
            <p className="eyebrow text-cyan">{m.period}</p>
            <p className="mt-3 font-display text-2xl font-medium text-stellar">{m.title}</p>
            <p className="mt-3 text-sm leading-relaxed text-ice/65">{m.text}</p>
            {m.isPlaceholder && <PlaceholderBadge className="mt-4" />}
          </li>
        ))}
      </ol>
    </div>
  );
}
