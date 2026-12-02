import { cn } from "@/lib/utils";
import { isSnowSeason } from "./snow/snowStore";

export function SantaHat({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 82"
      aria-hidden
      className={cn("hat pointer-events-none overflow-visible", className)}
    >
      <defs>
        <linearGradient id="hat-red" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ee5a4f" />
          <stop offset="0.6" stopColor="#cf3a33" />
          <stop offset="1" stopColor="#9e2622" />
        </linearGradient>
        <linearGradient id="hat-fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d5dfee" />
        </linearGradient>
      </defs>

      {/* floppy tip + pom-pom, swaying */}
      <g className="hat-tip">
        <path
          d="M62 18 C46 7 24 7 13 21 C8 27 6 34 7 41 C11 34 16 29 24 26 C34 22 45 24 54 29 Z"
          fill="url(#hat-red)"
        />
        <circle cx="7.5" cy="44" r="7.5" fill="url(#hat-fur)" />
        <circle cx="5.5" cy="41.5" r="2.6" fill="#fff" opacity="0.9" />
      </g>

      {/* crown */}
      <path
        d="M16 68 C18 46 32 24 56 17 C70 13 81 22 84 38 C86 48 85 58 85 68 Z"
        fill="url(#hat-red)"
      />
      <path
        d="M62 19 C72 19 79 26 82 38"
        stroke="#ff9a90"
        strokeOpacity="0.5"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* fur brim */}
      <rect x="9" y="61" width="84" height="16" rx="8" fill="url(#hat-fur)" />
      <path
        d="M16 65 q4 -2 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  /** Force the festive hat on/off. Defaults to the snow season. */
  hat?: boolean;
}

export default function Logo({ className, hat = isSnowSeason() }: LogoProps) {
  return (
    <span className={cn("relative inline-block shrink-0", className)}>
      <img
        src="/images/logo.webp"
        alt=""
        width="64"
        height="64"
        className="h-full w-full select-none brightness-[0.16] dark:brightness-100"
        draggable={false}
      />
      {hat && (
        <SantaHat className="absolute left-[21%] top-[1%] w-[50%] [--hat-tilt:-14deg] [transform:rotate(var(--hat-tilt))] origin-bottom" />
      )}
    </span>
  );
}
