import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const LampContainer = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "relative flex min-h-screen w-full flex-col items-center overflow-hidden bg-slate-950 z-0",
        className
      )}
    >
      {/* Faint architectural grid revealed only inside the lamp's light pool */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_55%_42%_at_50%_36%,black_15%,transparent_100%)]"
      />

      {/* Lamp light rig anchored at 30% viewport height */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[30%] flex items-center justify-center isolate z-0"
      >
        {/* Left conic light beam — pure CSS GPU scaleX */}
        <div
          style={{
            backgroundImage:
              "conic-gradient(var(--conic-position), var(--tw-gradient-stops))",
          }}
          className="animate-lamp-beam absolute right-1/2 top-0 h-72 w-[34rem] max-w-[50vw] origin-right overflow-visible bg-conic from-cyan-400/90 via-transparent to-transparent text-white [--conic-position:from_70deg_at_center_top] will-change-transform"
        >
          <div className="absolute bottom-0 left-0 z-20 h-48 w-full bg-slate-950 [mask-image:linear-gradient(to_top,white,transparent)]" />
          <div className="absolute bottom-0 left-0 z-20 h-full w-40 bg-slate-950 [mask-image:linear-gradient(to_right,white,transparent)]" />
        </div>

        {/* Right conic light beam — pure CSS GPU scaleX */}
        <div
          style={{
            backgroundImage:
              "conic-gradient(var(--conic-position), var(--tw-gradient-stops))",
          }}
          className="animate-lamp-beam absolute left-1/2 top-0 h-72 w-[34rem] max-w-[50vw] origin-left bg-conic from-transparent via-transparent to-cyan-400/90 text-white [--conic-position:from_290deg_at_center_top] will-change-transform"
        >
          <div className="absolute bottom-0 right-0 z-20 h-full w-40 bg-slate-950 [mask-image:linear-gradient(to_left,white,transparent)]" />
          <div className="absolute bottom-0 right-0 z-20 h-48 w-full bg-slate-950 [mask-image:linear-gradient(to_top,white,transparent)]" />
        </div>

        {/* Upper dark shroud so light only spills downward from the lamp bar */}
        <div className="absolute bottom-0 z-40 h-44 w-full bg-slate-950" />

        {/* Soft downward spotlight spill */}
        <div className="animate-lamp-spill absolute top-0 z-20 h-[26rem] w-[46rem] max-w-[95vw] bg-[radial-gradient(ellipse_55%_45%_at_50%_0%,rgba(34,211,238,0.20),rgba(6,182,212,0.06)_45%,transparent_75%)] will-change-transform" />

        {/* Focused core glow directly under the emitter line */}
        <div className="animate-lamp-core absolute top-0 z-30 h-20 w-80 max-w-[68vw] rounded-full bg-cyan-300/75 blur-2xl will-change-transform" />

        {/* Crisp tapered cyan emitter bar */}
        <div className="animate-lamp-bar absolute top-0 z-50 h-[2px] w-[34rem] max-w-[82vw] bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_24px_2px_rgba(34,211,238,0.65)] will-change-transform" />
      </div>

      {/* Subtle edge vignette for cinema-grade depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(2,6,23,0.75)_100%)]"
      />

      {/* Content anchored directly beneath the lamp bar */}
      <div className="relative z-50 mt-[calc(30vh+2.5rem)] flex w-full max-w-6xl flex-col items-center px-6">
        {children}
      </div>
    </div>
  );
};
