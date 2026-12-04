import { useMemo } from "react";
import type { Department, ID, Member } from "@/types/content";
import { hash } from "@/lib/format";

type Props = {
  departments: Department[];
  members: Member[];
  active: string; // department slug or "all"
  onSelect: (slug: string) => void;
};

/**
 * The community as a constellation: departments are bright nodes on an orbit,
 * members are stars bound to them. Selecting a node filters the directory.
 */
export default function Constellation({ departments, members, active, onSelect }: Props) {
  const layout = useMemo(() => {
    const nodes = departments.map((d, i) => {
      const a = (i / Math.max(1, departments.length)) * Math.PI * 2 - Math.PI / 2;
      return { d, a, x: 50 + Math.cos(a) * 30, y: 50 + Math.sin(a) * 30 };
    });
    const byId = new Map<ID, (typeof nodes)[number]>(nodes.map((n) => [n.d.id, n]));
    const stars = members.map((m) => {
      const parent = m.departmentId != null ? byId.get(m.departmentId) : undefined;
      const h = hash(m.slug);
      const a = ((h & 1023) / 1023) * Math.PI * 2;
      const r = 6 + ((h >> 10) & 255) / 255 * 9;
      const px = parent?.x ?? 50;
      const py = parent?.y ?? 50;
      return { m, parent, x: px + Math.cos(a) * r, y: py + Math.sin(a) * r };
    });
    const dust = Array.from({ length: 70 }, (_, i) => {
      const h = hash(`dust-${i}`);
      return { x: (h & 1023) / 10.23, y: ((h >> 10) & 1023) / 10.23, r: 0.15 + ((h >> 20) & 7) / 30 };
    });
    return { nodes, stars, dust };
  }, [departments, members]);

  return (
    <div className="relative aspect-square w-full">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" role="img" aria-label="Constellation of departments and members">
        {layout.dust.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#B6D8FF" opacity="0.25" />)}
        <circle cx="50" cy="50" r="30" fill="none" stroke="#B6D8FF" strokeOpacity="0.08" strokeWidth="0.2" />
        <circle cx="50" cy="50" r="46" fill="none" stroke="#B6D8FF" strokeOpacity="0.05" strokeWidth="0.2" strokeDasharray="0.6 1.4" />
        <circle cx="50" cy="50" r="4" fill="#19D9D0" opacity="0.18" />
        <circle cx="50" cy="50" r="1.2" fill="#F2F5FA" />
        {layout.nodes.map((n) => (
          <line key={`c${n.d.id}`} x1="50" y1="50" x2={n.x} y2={n.y} stroke="#246BCE" strokeOpacity={active === "all" || active === n.d.slug ? 0.45 : 0.1} strokeWidth="0.2" className="transition-[stroke-opacity] duration-700" />
        ))}
        {layout.stars.map((s) => {
          const on = active === "all" || s.parent?.d.slug === active;
          return (
            <g key={s.m.id} className="transition-opacity duration-700" opacity={on ? 1 : 0.15}>
              {s.parent && <line x1={s.parent.x} y1={s.parent.y} x2={s.x} y2={s.y} stroke="#B6D8FF" strokeOpacity="0.18" strokeWidth="0.12" />}
              <circle cx={s.x} cy={s.y} r="0.7" fill="#B6D8FF" />
            </g>
          );
        })}
      </svg>
      {layout.nodes.map((n) => {
        const on = active === n.d.slug;
        return (
          <button
            key={n.d.id}
            type="button"
            onClick={() => onSelect(on ? "all" : n.d.slug)}
            aria-pressed={on}
            className="group absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
          >
            <span className={`relative block size-4 rounded-full border-2 transition-all duration-500 ${on ? "scale-125 border-cyan bg-cyan shadow-[0_0_24px_6px_rgb(25_217_208/0.55)]" : "border-ice/70 bg-space group-hover:border-cyan"}`} />
            {/* Label pushed outward along the node's radius, clear of its stars */}
            <span
              className={`absolute left-1/2 top-1/2 whitespace-nowrap font-display text-[0.7rem] uppercase tracking-[0.16em] transition-colors ${on ? "text-cyan" : "text-ice/60 group-hover:text-stellar"}`}
              style={{ transform: `translate(calc(-50% + ${Math.cos(n.a) * 88}px), calc(-50% + ${Math.sin(n.a) * 40}px))` }}
            >
              {n.d.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
