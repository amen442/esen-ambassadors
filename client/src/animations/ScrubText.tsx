import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import { gsap } from "./gsap";

type Props = { text: string; className?: string; as?: "p" | "h2" };

/** Words light up one after another as the paragraph crosses the viewport (scroll-scrubbed, native scroll). */
export default function ScrubText({ text, className = "", as: Tag = "p" }: Props) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();

  useGSAP(
    () => {
      if (reduce) return;
      gsap.fromTo(
        ref.current!.querySelectorAll("[data-w]"),
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: ref.current, start: "top 82%", end: "bottom 45%", scrub: 0.4 },
        },
      );
    },
    { scope: ref, dependencies: [text, reduce] },
  );

  return (
    <Tag ref={ref} className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} data-w className="inline">
          {w}{" "}
        </span>
      ))}
    </Tag>
  );
}
