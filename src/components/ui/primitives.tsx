import { useEffect, useState, type ReactNode } from "react";
import { motion } from "../animations/motion";
import {
  isSnowSeason,
  useKicked,
  useSnowEnabled,
  useSnowSurface,
} from "../snow/snowStore";
import { cn } from "@/lib/utils";

/** Fade-up on scroll into view. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Narrow, left-aligned column every page lives in. */
export function Column({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-3xl px-6", className)}>{children}</div>;
}

/** Small monospace label, e.g. "01 — projects". */
export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("font-mono text-xs lowercase tracking-tight text-faint", className)}>
      {children}
    </span>
  );
}

/** Left-aligned page title used by Projects / Contact / 404. */
export function PageHeader({
  label,
  title,
  children,
}: {
  label: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="pt-16 md:pt-24">
      <Mono className="animate-rise block">{label}</Mono>
      <h1
        className="animate-rise mt-4 text-4xl font-semibold tracking-[-0.03em] text-fg md:text-5xl"
        style={{ animationDelay: "0.06s" }}
      >
        {title}
      </h1>
      {children && (
        <p
          className="animate-rise mt-4 max-w-xl text-[15px] leading-relaxed text-muted"
          style={{ animationDelay: "0.12s" }}
        >
          {children}
        </p>
      )}
    </header>
  );
}

/** Thin rule that doubles as a snow ledge. */
export function Ledge({ className, depth = 8 }: { className?: string; depth?: number }) {
  const ref = useSnowSurface<HTMLDivElement>({ maxDepth: depth, seed: 0.55 });
  return <div ref={ref} aria-hidden className={cn("h-px w-full bg-line", className)} />;
}

function useNigeriaTime() {
  const fmt = () =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Africa/Lagos",
    }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = window.setInterval(() => setTime(fmt()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/** Tiny footer line: local time + year. */
export function MetaBar({ className }: { className?: string }) {
  const time = useNigeriaTime();
  const kicked = useKicked();
  const snow = useSnowEnabled() && isSnowSeason();
  return (
    <div className={cn("flex items-center justify-between gap-4 font-mono text-xs text-faint", className)}>
      <span>
        nigeria · {time} wat
      </span>
      {snow && kicked > 0 && (
        <span className="hidden tabular-nums sm:inline" title="Snow you've knocked loose">
          ❄ {kicked.toLocaleString()} kicked
        </span>
      )}
      <span>© {new Date().getFullYear()} sir-p</span>
    </div>
  );
}

/** Invisible ledge pinned to the bottom of the viewport — the "ground". */
export function SnowGround() {
  const ground = useSnowSurface<HTMLDivElement>({ maxDepth: 14, seed: 0.6, anchor: "bottom" });
  return (
    <div
      ref={ground}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 bottom-0 z-0 h-px"
    />
  );
}
