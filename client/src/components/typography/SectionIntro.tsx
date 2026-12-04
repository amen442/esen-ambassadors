import type { ReactNode } from "react";
import Reveal from "@/animations/Reveal";

type Props = {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "split";
  as?: "h1" | "h2";
};

/** Editorial section opener: index number + eyebrow, large title, optional lead paragraph. */
export default function SectionIntro({ index, eyebrow, title, lead, align = "left", as: H = "h2" }: Props) {
  return (
    <div className={align === "split" ? "grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end" : "max-w-4xl"}>
      <div>
        <Reveal>
          <p className="eyebrow flex items-center gap-4">
            {index && <span className="text-cyan">{index}</span>}
            <span aria-hidden className="h-px w-10 bg-ice/30" />
            {eyebrow}
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <H className="mt-6 text-display font-medium text-stellar">{title}</H>
        </Reveal>
      </div>
      {lead && (
        <Reveal delay={0.16}>
          <p className={`text-lg leading-relaxed text-ice/70 ${align === "split" ? "lg:pb-3" : "mt-8 max-w-2xl"}`}>{lead}</p>
        </Reveal>
      )}
    </div>
  );
}
