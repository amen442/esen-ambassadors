import { textBlocks } from "@/lib/format";

/** Renders stored plain text (paragraphs + "## " subheadings) with editorial typography. */
export default function RichText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`space-y-6 text-lg leading-[1.75] text-ice/80 ${className}`}>
      {textBlocks(text).map((b, i) =>
        b.type === "h" ? (
          <h2 key={i} className="pt-6 font-display text-3xl font-medium tracking-tight text-stellar">{b.text}</h2>
        ) : (
          <p key={i}>{b.text}</p>
        ),
      )}
    </div>
  );
}
