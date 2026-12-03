import { useCallback, useEffect, useRef, useState, lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import Toast from "./components/Toast";
import Navbar from "./components/Layout/Navbar";
import SocialBar from "./components/Layout/SocialBar";
import { SnowGround } from "./components/ui/primitives";
import Backdrop from "./components/fun/Backdrop";
import LoadingSpinner from "./components/ui/LoadingSpinner";
import Intro from "./components/Intro";
import { isSnowSeason, useSnowEnabled } from "./components/snow/snowStore";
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

// Snow engine only ships when it's needed
const SnowCanvas = lazy(() => import("./components/snow/SnowCanvas"));

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  );
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export default function App() {
  const location = useLocation();

  const snowOn = useSnowEnabled();
  const reducedMotion = useReducedMotion();
  const showSnow = isSnowSeason() && snowOn && !reducedMotion;

  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      // Check if intro has already been shown in this session
      return sessionStorage.getItem("introShown") !== "true";
    } catch {
      return true;
    }
  });

  const [cameFromIntro] = useState(showIntro);
  const initialPathRef = useRef(location.pathname);
  const [navigated, setNavigated] = useState(false);

  useEffect(() => {
    if (location.pathname !== initialPathRef.current) {
      setNavigated(true);
    }
  }, [location.pathname]);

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

      <AnimatePresence mode="wait">
        {showIntro ? (
          <Intro key="intro" onFinish={handleIntroFinish} />
        ) : (
          <motion.div
            key="app"
            initial={cameFromIntro ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.25, 0, 0.35, 1] }}
            className="relative min-h-screen w-full"
          >
            <div className="relative">
              {showSnow && (
                <Suspense fallback={null}>
                  <SnowCanvas />
                </Suspense>
              )}
              <Backdrop />
              <Toast />
              <Navbar />
              <SocialBar />
              {showSnow && <SnowGround />}
              <div className="h-16" aria-hidden />
              <AnimatePresence mode="wait">
                <motion.div
                  key={location.pathname}
                  className="relative z-10"
                  variants={pageTransitionVariants}
                  initial={navigated ? "initial" : false}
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
