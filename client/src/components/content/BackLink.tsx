import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-3 font-display text-xs uppercase tracking-[0.22em] text-ice/60 transition-colors hover:text-cyan">
      <ArrowLeft aria-hidden className="size-4 transition-transform duration-500 group-hover:-translate-x-1" />
      {label}
    </Link>
  );
}
