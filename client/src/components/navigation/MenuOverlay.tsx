import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { navigation, site } from "@/config/site";

type Props = { onClose: () => void };

/** Full-screen index of the universe. Escape closes it, focus is trapped inside while open. */
export default function MenuOverlay({ onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const root = ref.current;
    root?.querySelector<HTMLElement>("a")?.focus();
    document.documentElement.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !root) return;
      const items = root.querySelectorAll<HTMLElement>("a, button");
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      previous?.focus();
    };
  }, [onClose]);

  return (
    <motion.div
      ref={ref}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
      className="fixed inset-0 z-40 overflow-y-auto bg-space pt-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_85%_20%,rgb(36_107_206/0.22),transparent),radial-gradient(ellipse_40%_40%_at_10%_90%,rgb(25_217_208/0.08),transparent)]"
      />
      <div className="container-wide relative grid gap-12 pb-16 lg:grid-cols-[1fr_20rem]">
        <nav aria-label="Site index">
          <ul className="border-t border-line">
            {navigation.map((item, i) => (
              <motion.li
                key={item.to}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + i * 0.04, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="border-b border-line"
              >
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group flex items-baseline gap-6 py-3 transition-colors sm:py-3 ${
                      isActive ? "text-cyan" : "text-stellar hover:text-ice"
                    }`
                  }
                >
                  <span className="w-8 font-display text-xs tracking-[0.2em] text-ice/50">{item.index}</span>
                  <span className="font-display text-3xl font-medium tracking-tight transition-transform duration-700 ease-[var(--ease-cosmic)] group-hover:translate-x-3 sm:text-[min(3rem,5.2vh)]">
                    {item.label}
                  </span>
                </NavLink>
              </motion.li>
            ))}
          </ul>
        </nav>
        <motion.aside
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="flex flex-col justify-end gap-6 text-sm text-ice/70"
        >
          <p className="font-display text-2xl leading-tight text-stellar">{site.altStatement}</p>
          <p>{site.statement}</p>
        </motion.aside>
      </div>
    </motion.div>
  );
}
