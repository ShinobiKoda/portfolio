import { useCallback, useEffect, useState, lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import SocialBar from "./components/Layout/SocialBar";
import { Analytics } from "@vercel/analytics/react";
import Toast from "./components/Toast";
import Navbar from "./components/Layout/Navbar";
import LoadingSpinner from "./components/ui/LoadingSpinner";
import Intro from "./components/Intro";
import {
  motion,
  AnimatePresence,
  pageTransitionVariants,
} from "./components/animations/motion";

import Home from "./pages/Home";

// Lazy load secondary pages
const Contact = lazy(() => import("./pages/Contact"));
const ProjectsPage = lazy(() => import("./pages/Projects"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Lazy load heavy components
const ParticlesAnimation = lazy(
  () => import("./components/animations/Particles/Particles"),
);

export default function App() {
  const location = useLocation();

  const isHolidaySeason = () => {
    // Match particleConfig logic: show particles in December only
    return new Date().getMonth() === 11;
  };

  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      // Check if intro has already been shown in this session
      return sessionStorage.getItem("introShown") !== "true";
    } catch {
      return true;
    }
  });

  const handleIntroFinish = useCallback(() => {
    setShowIntro(false);
    try {
      sessionStorage.setItem("introShown", "true");
    } catch {}
  }, []);

  useEffect(() => {
    if (!showIntro) return;
    // Safety fallback in case WebGL or image loading stalls
    const timer = setTimeout(handleIntroFinish, 6000);
    return () => clearTimeout(timer);
  }, [showIntro, handleIntroFinish]);

  return (
    <>
      <Analytics />

      <AnimatePresence mode="wait" initial={false}>
        {showIntro ? (
          <Intro key="intro" onFinish={handleIntroFinish} />
        ) : (
          <motion.div
            key="app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.25, 0, 0.35, 1] }}
            className="w-full min-h-screen bg-(--background-color) relative"
          >
            <div className="relative z-30">
              {(location.pathname === "/" || isHolidaySeason()) && (
                <Suspense fallback={null}>
                  <ParticlesAnimation className="pointer-events-none fixed inset-0 z-[35] h-full w-full" />
                </Suspense>
              )}
              <Toast />
              <Navbar />
              <SocialBar />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={location.pathname}
                  variants={pageTransitionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  <Suspense fallback={<LoadingSpinner />}>
                    <Routes location={location}>
                      <Route path="/" element={<Home />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/projects" element={<ProjectsPage />} />
                      {import.meta.env.DEV && (
                        <Route path="/loader-preview" element={<LoadingSpinner />} />
                      )}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
