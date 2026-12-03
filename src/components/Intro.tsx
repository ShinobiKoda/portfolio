import { useCallback, useEffect, useRef } from "react";
import { motion, introContainer } from "./animations/motion";
import { GlassIconReveal } from "@/components/ui/liquid-glass-logo-reveal";
import { useTheme } from "@/lib/theme";

interface IntroProps {
  onFinish?: () => void;
}

export default function Intro({ onFinish }: IntroProps) {
  const theme = useTheme();
  const isDark = theme === "dark";
  const finishedRef = useRef(false);
  const holdTimerRef = useRef<number | null>(null);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish?.();
  }, [onFinish]);

  const handleRevealComplete = useCallback(() => {
    holdTimerRef.current = window.setTimeout(finish, 350);
  }, [finish]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        finish();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
    };
  }, [finish]);

  return (
    <motion.div
      className="fixed inset-0 z-50 h-svh w-full overflow-hidden bg-ink"
      variants={introContainer}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <GlassIconReveal
        logo="/images/logo.webp"
        label="Praise logo"
        look={isDark ? "dark" : "light"}
        background={isDark ? "#131312" : "#e6e4df"}
        plateColor={isDark ? "#1c1b19" : "#f2f0ec"}
        logoColor={isDark ? "#e9e7e2" : "#2a2926"}
        iconPlate={isDark}
        tileSize={280}
        logoScale={0.76}
        finalScale={0.92}
        loop={false}
        speed={1.15}
        replayOnClick={false}
        onComplete={handleRevealComplete}
        tuning={{
          dispersion: 1.25,
          colorBleed: 0.65,
          startZoom: 2.1,
          sheen: 1.1,
        }}
        className="h-full w-full"
      />

      <button
        type="button"
        onClick={finish}
        className="font-mono absolute bottom-8 right-8 text-xs tracking-widest uppercase text-muted hover:text-fg transition-colors duration-200 cursor-pointer"
      >
        Skip
      </button>
    </motion.div>
  );
}
