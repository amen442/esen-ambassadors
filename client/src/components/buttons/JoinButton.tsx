import { Link } from "react-router-dom";

/** Signature CTA of the navigation: a pill with a slowly orbiting light along its border. */
export default function JoinButton({ className = "" }: { className?: string }) {
  return (
    <Link to="/join" className={`group relative inline-flex h-10 items-center overflow-hidden rounded-full p-px ${className}`}>
      <span aria-hidden className="absolute inset-[-150%] bg-[conic-gradient(from_0deg,transparent_0deg,#19D9D0_50deg,transparent_110deg,transparent_180deg,#246BCE_230deg,transparent_290deg)] motion-safe:animate-[spin_5s_linear_infinite]" />
      <span className="relative inline-flex h-full items-center gap-2.5 rounded-full bg-space/90 px-5 font-display text-[0.68rem] uppercase tracking-[0.22em] text-stellar backdrop-blur transition-colors duration-500 group-hover:bg-navy/80">
        <span aria-hidden className="size-1.5 rounded-full bg-cyan shadow-[0_0_10px_2px_rgb(25_217_208/0.8)] transition-transform duration-500 group-hover:scale-150" />
        Join us
      </span>
    </Link>
  );
}
