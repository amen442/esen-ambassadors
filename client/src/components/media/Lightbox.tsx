import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Media } from "@/types/content";
import Visual from "./Visual";

type Props = { items: Media[]; seed: string; title: string };

/**
 * Gallery grid + accessible lightbox: Escape closes, arrows navigate, focus returns to the
 * thumbnail that opened it, background scroll is locked while open.
 */
export default function Gallery({ items, seed, title }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen((i) => {
      if (i !== null) requestAnimationFrame(() => triggers.current[i]?.focus());
      return null;
    });
  }, []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (open === null) return;
    closeBtn.current?.focus();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "Tab") {
        // Keep focus inside the dialog's three controls.
        const nodes = document.querySelectorAll<HTMLElement>("[data-lightbox] button");
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open, close, step]);

  if (!items.length) return null;

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map((m, i) => (
          <li key={i} className={i % 5 === 0 ? "col-span-2 row-span-2" : ""}>
            <button
              ref={(el) => void (triggers.current[i] = el)}
              type="button"
              onClick={() => setOpen(i)}
              className="group block size-full overflow-hidden"
              aria-label={`Open image ${i + 1} of ${items.length}: ${m.alt}`}
            >
              <Visual media={m} seed={`${seed}-${i}`} variant={i % 2 ? "wave" : "portal"} className={`w-full transition-transform duration-1000 ease-[var(--ease-cosmic)] group-hover:scale-[1.03] aspect-square`} />
            </button>
          </li>
        ))}
      </ul>

      {createPortal(
        <AnimatePresence>
          {open !== null && (
            <motion.div
              data-lightbox
              role="dialog"
              aria-modal="true"
              aria-label={`${title} — image ${open + 1} of ${items.length}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[80] grid place-items-center bg-space/95 p-4 backdrop-blur-sm sm:p-12"
              onClick={(e) => e.target === e.currentTarget && close()}
            >
              <motion.div key={open} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="w-full max-w-5xl">
                <Visual media={items[open]} seed={`${seed}-${open}`} variant={open % 2 ? "wave" : "portal"} eager className="aspect-[16/10] w-full" />
                <p className="mt-4 flex justify-between text-sm text-ice/60">
                  <span>{items[open].alt}</span>
                  <span className="font-display tracking-[0.2em]">{String(open + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
                </p>
              </motion.div>
              <button ref={closeBtn} type="button" onClick={close} aria-label="Close gallery" className="absolute right-4 top-4 grid size-12 place-items-center rounded-full border border-line text-stellar hover:border-cyan hover:text-cyan sm:right-8 sm:top-8">
                <X className="size-5" aria-hidden />
              </button>
              <button type="button" onClick={() => step(-1)} aria-label="Previous image" className="absolute left-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full border border-line bg-space/60 text-stellar hover:border-cyan hover:text-cyan sm:left-6">
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next image" className="absolute right-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full border border-line bg-space/60 text-stellar hover:border-cyan hover:text-cyan sm:right-6">
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
