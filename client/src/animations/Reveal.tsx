import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Props = { children: ReactNode; delay?: number; y?: number; className?: string };

/**
 * Brings content in once when it enters the viewport, in the home hero's 3D language:
 * it tilts up from below in perspective and comes into focus. Instant when reduced motion is requested.
 */
export default function Reveal({ children, delay = 0, y = 28, className }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      style={{ transformPerspective: 1100, transformOrigin: "50% 100%" }}
      initial={reduce ? false : { opacity: 0, y: y * 1.3, rotateX: -32, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1.2, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
