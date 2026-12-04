import { Link } from "react-router-dom";
import type { Project } from "@/types/content";
import Visual from "@/components/media/Visual";
import Reveal from "@/animations/Reveal";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import StatusTag from "./StatusTag";
import { pad } from "@/lib/format";

const SHAPES = ["md:col-span-7 aspect-[16/11]", "md:col-span-5 md:mt-40 aspect-[4/5]", "md:col-span-5 aspect-[4/5]", "md:col-span-6 md:col-start-7 md:mt-10 aspect-[16/11]", "md:col-span-8 md:col-start-3 aspect-[16/9]"];
const ART = ["portal", "monolith", "orbit", "wave", "grid"] as const;

/** Visual atlas: an asymmetric 12-column composition, every piece a different shape. */
export default function ProjectAtlas({ projects }: { projects: Project[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-16 md:grid-cols-12">
      {projects.map((p, i) => {
        const shape = SHAPES[i % SHAPES.length];
        const [span, ...rest] = shape.split(" ");
        const aspect = rest.filter((c) => c.startsWith("aspect")).join(" ");
        const offsets = rest.filter((c) => !c.startsWith("aspect")).join(" ");
        return (
          <li key={p.id} className={`${span} ${offsets}`}>
            <Reveal y={40}>
              <Link to={`/projects/${p.slug}`} className="group block">
                <div className="relative overflow-hidden">
                  <Visual media={p.cover} seed={p.slug} variant={ART[i % ART.length]} className={`w-full transition-transform duration-[1.4s] ease-[var(--ease-cosmic)] group-hover:scale-[1.04] ${aspect}`} />
                  {p.isPlaceholder && <PlaceholderBadge className="absolute right-4 top-4" />}
                </div>
                <div className="mt-5 flex items-start justify-between gap-6">
                  <div>
                    <p className="font-display text-xs tracking-[0.2em] text-ice/40">{pad(i + 1)} — {p.category}</p>
                    <p className="mt-2 font-display text-3xl font-medium tracking-tight text-stellar transition-colors group-hover:text-cyan">{p.title}</p>
                  </div>
                  <StatusTag status={p.status} />
                </div>
              </Link>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
