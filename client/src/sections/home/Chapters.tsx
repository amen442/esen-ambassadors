import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/animations/Reveal";
import SectionIntro from "@/components/typography/SectionIntro";

const CHAPTERS = [
  { index: "02", to: "/about", title: "About", text: "Who we are, our mission, vision and journey." },
  { index: "03", to: "/team", title: "Team", text: "The ambassadors, their departments and roles." },
  { index: "04", to: "/experiences", title: "Experiences", text: "Events, speakers, galleries and registrations." },
  { index: "05", to: "/projects", title: "Projects", text: "Initiatives the community builds and leads." },
  { index: "06", to: "/impact", title: "Impact", text: "Verified figures, never invented." },
  { index: "07", to: "/journal", title: "Journal", text: "Stories, interviews and news." },
  { index: "08", to: "/partners", title: "Partners", text: "The organisations we build with." },
];

/** Index of the universe's chapters: an editorial table of contents rather than a grid of cards. */
export default function Chapters() {
  return (
    <section data-env="chapters" aria-labelledby="chapters-title" className="py-24 sm:py-32">
      <div className="container-wide">
        <SectionIntro eyebrow="Chapters" title={<span id="chapters-title">Explore the universe.</span>} align="split" lead="Seven chapters, one constellation. Each one opens onto a part of the community." />
        <ul className="mt-16 border-t border-line">
          {CHAPTERS.map((c, i) => (
            <li key={c.to} className="border-b border-line">
              <Reveal delay={i * 0.04} y={16}>
                <Link
                  to={c.to}
                  className="group relative grid grid-cols-[3rem_1fr_auto] items-center gap-4 overflow-hidden py-7 sm:grid-cols-[5rem_minmax(0,1fr)_minmax(0,1fr)_auto] sm:py-9"
                >
                  <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-gradient-to-r from-electric/10 via-cyan/5 to-transparent transition-transform duration-700 ease-[var(--ease-cosmic)] group-hover:scale-y-100" />
                  <span className="relative font-display text-xs tracking-[0.2em] text-cyan">{c.index}</span>
                  <span className="relative font-display text-3xl font-medium tracking-tight text-stellar sm:text-5xl">{c.title}</span>
                  <span className="relative hidden text-ice/60 sm:block">{c.text}</span>
                  <ArrowUpRight aria-hidden className="relative size-6 text-ice/50 transition-[transform,color] duration-700 ease-[var(--ease-cosmic)] group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-cyan" />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
