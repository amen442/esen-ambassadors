import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { navigation, site } from "@/config/site";
import JoinButton from "@/components/buttons/JoinButton";
import MenuOverlay from "./MenuOverlay";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled && !open
            ? "border-b border-line bg-space/70 backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <nav aria-label="Main" className="container-wide flex h-18 items-center justify-between gap-6 py-4">
          <Link to="/" className="group flex items-center gap-3" aria-label={`${site.name} — home`}>
            <img
              src="/images/logo-light.webp"
              alt=""
              width={40}
              height={43}
              className="h-10 w-auto transition-transform duration-700 ease-[var(--ease-cosmic)] group-hover:rotate-[-8deg]"
            />
            <span className="hidden font-display text-[0.95rem] font-semibold leading-none tracking-tight sm:block">
              ESEN
              <span className="block text-[0.62rem] font-medium tracking-[0.34em] text-ice/70">AMBASSADORS</span>
            </span>
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {navigation
              .filter((n) => n.primary)
              .map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `group relative block px-3.5 py-2 font-display text-sm tracking-wide transition-colors ${
                        isActive ? "text-stellar" : "text-ice/65 hover:text-stellar"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {/* Text roll: the label slides up and its twin rises from below. */}
                        <span className="relative block overflow-hidden">
                          <span className="block transition-transform duration-500 ease-[var(--ease-cosmic)] group-hover:-translate-y-full">{item.label}</span>
                          <span aria-hidden className="absolute inset-0 block translate-y-full text-cyan transition-transform duration-500 ease-[var(--ease-cosmic)] group-hover:translate-y-0">{item.label}</span>
                        </span>
                        <span
                          aria-hidden
                          className={`absolute left-1/2 -bottom-1 size-1 -translate-x-1/2 rounded-full bg-cyan shadow-[0_0_8px_2px_rgb(25_217_208/0.7)] transition-[opacity,transform] duration-500 ${
                            isActive ? "scale-100 opacity-100" : "scale-0 opacity-0"
                          }`}
                        />
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
          </ul>

          <div className="flex items-center gap-3">
            <JoinButton className="hidden sm:inline-flex" />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="site-menu"
              className="group flex h-10 items-center gap-3 rounded-full border border-line px-4 font-display text-xs uppercase tracking-[0.24em] text-ice transition-colors hover:border-ice/40 hover:text-stellar"
            >
              <span className="hidden sm:inline">{open ? "Close" : "Menu"}</span>
              <span aria-hidden className="relative block h-2.5 w-4">
                <span
                  className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ${
                    open ? "translate-y-[5px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-500 ${
                    open ? "-translate-y-[4px] -rotate-45" : ""
                  }`}
                />
              </span>
              <span className="sr-only sm:hidden">{open ? "Close menu" : "Open menu"}</span>
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>{open && <MenuOverlay onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}
