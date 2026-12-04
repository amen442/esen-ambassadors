import { useEffect } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/navigation/Footer";
import ScrollProgress from "@/components/feedback/ScrollProgress";
import { ScrollTrigger } from "@/animations/gsap";
import AnimatedBackground from "@/components/background/AnimatedBackground";
import ScrollEnvironmentController from "@/three/controllers/ScrollEnvironmentController";

export default function RootLayout() {
  const { pathname } = useLocation();

  // New page = new layout: let ScrollTrigger recompute its positions.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return (
    // reducedMotion="user": every Framer animation honours the OS "reduce motion" setting.
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-stellar focus:px-4 focus:py-2 focus:text-space"
      >
        Skip to content
      </a>
      <AnimatedBackground />
      <ScrollEnvironmentController />
      <ScrollProgress />
      <Navbar />
      <motion.main
        id="main"
        className="relative z-10"
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <Outlet />
      </motion.main>
      <div className="relative z-10">
        <Footer />
      </div>
      <ScrollRestoration />
    </MotionConfig>
  );
}
