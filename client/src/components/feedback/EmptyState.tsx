import type { ReactNode } from "react";

type Props = { title: string; children?: ReactNode; action?: ReactNode };

/**
 * Honest empty state: shown when no content has been published yet.
 * We never fill the gap with invented members, events or figures.
 */
export default function EmptyState({ title, children, action }: Props) {
  return (
    <div className="relative overflow-hidden border border-dashed border-ice/20 px-8 py-16 text-center sm:px-16">
      <div aria-hidden className="mx-auto mb-8 grid size-16 place-items-center">
        <span className="absolute size-16 rounded-full border border-ice/15" />
        <span className="absolute size-10 rounded-full border border-electric/40" />
        <span className="size-2 rounded-full bg-cyan shadow-[0_0_16px_3px_rgb(25_217_208/0.6)]" />
      </div>
      <p className="font-display text-2xl tracking-tight text-stellar">{title}</p>
      {children && <div className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ice/60">{children}</div>}
      {action && <div className="mt-8 flex justify-center">{action}</div>}
    </div>
  );
}
