import { Link } from "react-router-dom";
import { navigation, site } from "@/config/site";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-32 overflow-hidden border-t border-line">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-px mx-auto h-px max-w-3xl bg-gradient-to-r from-transparent via-cyan/70 to-transparent"
      />
      <div className="container-wide grid gap-14 py-20 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-md">
          <img src="/images/logo-light.webp" alt={site.name} width={56} height={60} className="h-14 w-auto" />
          <p className="mt-8 font-display text-3xl leading-[1.05] tracking-tight text-stellar">
            {site.altStatement}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-ice/60">{site.statement}</p>
        </div>

        <nav aria-label="Footer">
          <p className="eyebrow mb-6">Explore</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {navigation.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-ice/70 transition-colors hover:text-cyan">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="eyebrow mb-6">Connect</p>
          {/* Official channels are managed from the admin dashboard (settings). Nothing is invented here. */}
          <p className="text-sm leading-relaxed text-ice/60">
            Official contact channels will appear here once published by the team.
          </p>
          <Link to="/contact" className="mt-6 inline-block font-display text-sm text-stellar underline decoration-cyan/60 underline-offset-8 hover:text-cyan">
            Write to us
          </Link>
        </div>
      </div>

      <div className="container-wide flex flex-col justify-between gap-3 border-t border-line py-6 text-xs text-ice/45 sm:flex-row">
        <p>© {year} {site.name}. All rights reserved.</p>
        <p>École Supérieure de l'Économie Numérique</p>
      </div>

      <p
        aria-hidden
        className="pointer-events-none select-none whitespace-nowrap text-center font-display text-[15.4vw] font-semibold leading-[0.75] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgb(182_216_255/0.09)]"
      >
        AMBASSADORS
      </p>
    </footer>
  );
}
