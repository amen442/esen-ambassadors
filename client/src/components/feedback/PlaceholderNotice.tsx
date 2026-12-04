import { dataSource } from "@/services/source";

/** Page-level reminder that the visible content is a preview, not official information. */
export default function PlaceholderNotice({ what = "content" }: { what?: string }) {
  if (dataSource !== "placeholder") return null;
  return (
    <div role="note" className="container-wide">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-dashed border-cyan/25 py-3 text-xs text-ice/65">
        <span className="font-display uppercase tracking-[0.22em] text-cyan">Preview</span>
        The {what} below is clearly labelled placeholder content. It will be replaced by official information published by the team.
      </p>
    </div>
  );
}
