import type { EventItem } from "@/types/content";
import Button from "@/components/buttons/Button";
import { isUpcoming } from "@/lib/format";

/** Registration CTA: a real external link when provided, otherwise an explicit, non-clickable status. */
export default function RegisterButton({ event, size = "md" }: { event: EventItem; size?: "sm" | "md" | "lg" }) {
  if (!isUpcoming(event.startsAt)) return null;
  if (event.registrationUrl) {
    return <Button href={event.registrationUrl} size={size} icon>Register</Button>;
  }
  return (
    <span className="inline-flex h-12 items-center rounded-full border border-dashed border-ice/25 px-6 font-display text-[0.68rem] uppercase tracking-[0.18em] text-ice/50">
      Registration opens soon
    </span>
  );
}
