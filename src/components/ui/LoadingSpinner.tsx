import type { CSSProperties } from "react";
import logoMaskUrl from "@/assets/logo-mask.webp?inline";

const logoMaskStyle: CSSProperties = {
  maskImage: `url("${logoMaskUrl}")`,
  WebkitMaskImage: `url("${logoMaskUrl}")`,
  maskSize: "contain",
  WebkitMaskSize: "contain",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
  maskPosition: "center",
  WebkitMaskPosition: "center",
};

const LoadingSpinner = () => {
  return (
    <div
      className="flex items-center justify-center w-full min-h-screen bg-slate-950"
      role="status"
      aria-label="Loading"
    >
      <div className="relative h-28 w-28 select-none">
        {/* Dim base silhouette ("empty bottle") */}
        <div
          aria-hidden
          className="absolute inset-0 bg-white/15"
          style={logoMaskStyle}
        />

        {/* Liquid white fill masked strictly to the logo shape */}
        <div
          aria-hidden
          className="absolute inset-0 overflow-hidden"
          style={logoMaskStyle}
        >
          <div className="animate-logo-water absolute inset-0 h-[125%] w-full will-change-transform">
            {/* Back translucent wave crest for depth */}
            <svg
              viewBox="0 0 200 120"
              preserveAspectRatio="none"
              className="animate-logo-wave-back absolute left-0 top-0 h-full w-[200%] fill-white/45 will-change-transform"
            >
              <path d="M 0 14 Q 25 4, 50 14 T 100 14 T 150 14 T 200 14 L 200 120 L 0 120 Z" />
            </svg>

            {/* Front solid white liquid wave */}
            <svg
              viewBox="0 0 200 120"
              preserveAspectRatio="none"
              className="animate-logo-wave-front absolute left-0 top-0.5 h-full w-[200%] fill-white will-change-transform"
            >
              <path d="M 0 12 Q 25 2, 50 12 T 100 12 T 150 12 T 200 12 L 200 120 L 0 120 Z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
