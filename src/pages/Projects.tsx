import { useCallback, useEffect, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiGithub } from "react-icons/fi";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type PanInfo,
} from "motion/react";
import { Column, MetaBar, Mono } from "@/components/ui/primitives";
import { shakeSurface, useSnowSurface } from "@/components/snow/snowStore";
import { projects } from "@/services/FetchProjects";
import type { Personal_Projects } from "@/types";
import { techStack } from "@/data/tech";
import { cn } from "@/lib/utils";

const LIST: Personal_Projects[] = projects.personal_projects;
const N = LIST.length;

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};
/** Depths (px) of the layers that give each card its edge thickness. */
const SLAB = [2, 4, 6, 8, 10, 12];

const pad = (n: number) => String(n).padStart(2, "0");

/** Signed shortest distance from the active slide, wrapping around. */
const offsetOf = (i: number, active: number) => {
  let o = (i - active) % N;
  if (o > N / 2) o -= N;
  if (o < -N / 2) o += N;
  return o;
};

/* ─── A single card in the 3D ring ─────────────────────────── */
function Card({
  p,
  offset,
  onSelect,
}: {
  p: Personal_Projects;
  offset: number;
  onSelect: () => void;
}) {
  const center = offset === 0;
  const abs = Math.abs(offset);
  const hidden = abs > 2;
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!p.video || !v) return;

    const sync = () => {
      if (center && !document.hidden) {
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    };

    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      v.pause();
    };
  }, [center, p.video]);

  // cursor tilt + glare for the centre card
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 20 });
  const sry = useSpring(ry, { stiffness: 200, damping: 20 });
  const glare = useTransform(
    sry,
    (v) =>
      `radial-gradient(circle at ${50 + v * 5}% 30%, rgb(255 255 255 / 0.16), transparent 55%)`,
  );

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!center || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 22);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 16);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      className="absolute left-0 right-0 top-0 mx-auto w-[min(78vw,560px)] [transform-style:preserve-3d]"
      initial={false}
      animate={{
        x: `${offset * 60}%`,
        z: -abs * 200,
        rotateY: Math.sign(offset) * (abs === 0 ? 0 : abs === 1 ? 38 : 48),
        scale: center ? 1 : 0.88,
        opacity: hidden ? 0 : 1,
      }}
      transition={{ type: "spring", stiffness: 170, damping: 24, mass: 0.9 }}
      style={{ zIndex: 10 - abs, pointerEvents: hidden ? "none" : "auto" }}
    >
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={reset}
        onClick={center ? undefined : onSelect}
        style={{ rotateX: srx, rotateY: sry }}
        className={cn("relative [transform-style:preserve-3d]", !center && "cursor-pointer")}
      >
        {/* slab thickness: stacked layers behind the face read as a solid edge */}
        {SLAB.map((d) => (
          <div
            key={d}
            aria-hidden
            className="absolute inset-0 rounded-2xl border border-line-strong bg-ink-2"
            style={{ transform: `translateZ(${-d}px)`, filter: `brightness(${1 - d / 40})` }}
          />
        ))}
        {/* drop shadow on the far side of the slab */}
        <div
          aria-hidden
          className="absolute inset-0 rounded-2xl bg-black/60 blur-2xl"
          style={{ transform: "translateZ(-30px) translateY(24px) scale(0.94)" }}
        />

        {/* face */}
        <div className="relative overflow-hidden rounded-2xl border border-line-strong bg-ink-3">
          {p.video ? (
            <video
              ref={videoRef}
              src={p.video}
              poster={p.image}
              muted
              loop
              playsInline
              preload={center ? "auto" : hidden ? "none" : "metadata"}
              aria-label={`${p.name} preview`}
              className="aspect-[16/10] w-full select-none object-cover object-top"
            />
          ) : (
            <img
              src={p.image}
              alt={`${p.name} preview`}
              draggable={false}
              className="aspect-[16/10] w-full select-none object-cover object-top"
            />
          )}
          {/* depth shading: side cards fall into shadow instead of blurring (blur flattens 3D) */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-ink"
            initial={false}
            animate={{ opacity: center ? 0 : abs === 1 ? 0.3 : 0.45 }}
            transition={{ duration: 0.4 }}
          />
          {/* light raking across the angled side cards */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              opacity: center ? 0 : 1,
              background: `linear-gradient(${offset > 0 ? 90 : 270}deg, rgb(255 255 255 / 0.10), transparent 45%)`,
            }}
          />
          {center && (
            <motion.div className="pointer-events-none absolute inset-0" style={{ background: glare }} />
          )}
          {/* glossy top edge */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
          />
        </div>

        {/* floor reflection */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-full mt-2 overflow-hidden rounded-2xl opacity-25 [mask-image:linear-gradient(to_top,black,transparent_38%)]"
          style={{ transform: "scaleY(-1)" }}
        >
          <img
            src={p.image}
            alt=""
            draggable={false}
            className="aspect-[16/10] w-full select-none object-cover object-top"
          />
        </div>

        {center && p.live && p.status !== "pending" && (
          <a
            href={p.live}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${p.name}`}
            className="group/open absolute inset-0 grid place-items-center [transform-style:preserve-3d]"
          >
            <span
              className="flex scale-75 items-center gap-1.5 rounded-full bg-ink/85 px-4 py-2 font-mono text-xs text-fg opacity-0 shadow-xl shadow-black/50 backdrop-blur transition-all duration-300 group-hover/open:scale-100 group-hover/open:opacity-100"
              style={{ transform: "translateZ(60px)" }}
            >
              visit site <FiArrowUpRight size={12} />
            </span>
          </a>
        )}
      </motion.div>
    </motion.div>
  );
}

/* ─── Snow ledge that sits on top of the centre card ───────── */
// One ledge for the whole carousel: when the card under it changes, the
// pile is flung off the way the old card slides and fresh snow settles.
function CenterLedge({ active, dir }: { active: number; dir: number }) {
  const el = useRef<HTMLDivElement | null>(null);
  const register = useSnowSurface<HTMLDivElement>({ inset: 14, maxDepth: 12, seed: 0.55 });
  const ref = useCallback(
    (node: HTMLDivElement | null) => {
      el.current = node;
      return register(node);
    },
    [register],
  );

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // next (dir 1) slides the old card left, prev slides it right
    shakeSurface(el.current, -dir);
  }, [active, dir]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute left-0 right-0 top-0 mx-auto h-px w-[min(78vw,560px)]"
    />
  );
}

/* ─── Letters that rise in one by one ──────────────────────── */
function RiseText({ text }: { text: string }) {
  return (
    <span aria-label={text} className="inline-block">
      {text.split(" ").map((word, w) => (
        <span key={w} className="inline-block whitespace-nowrap">
          {[...word].map((ch, i) => (
            <span key={i} className="inline-block overflow-hidden align-bottom">
              <motion.span
                aria-hidden
                className="inline-block"
                initial={{ y: "110%", rotate: 8 }}
                animate={{ y: 0, rotate: 0 }}
                transition={{ duration: 0.5, delay: (w * 4 + i) * 0.018, ease: [0.16, 1, 0.3, 1] }}
              >
                {ch}
              </motion.span>
            </span>
          ))}
          {" "}
        </span>
      ))}
    </span>
  );
}

const Projects = () => {
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  const p = LIST[active];

  const go = useCallback((delta: number) => {
    if (delta === 0) return;
    setDir(delta > 0 ? 1 : -1);
    setActive((a) => (a + delta + N) % N);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const onPanEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 50 || info.velocity.x > 400) go(-1);
  };

  return (
    <div className="flex min-h-[calc(100svh-4rem)] flex-col overflow-x-clip">
      <Column className="pt-10 md:pt-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <Mono className="animate-rise block">01 — projects</Mono>
            <h1
              className="animate-rise mt-3 text-3xl font-semibold tracking-[-0.03em] text-fg md:text-4xl"
              style={{ animationDelay: "0.06s" }}
            >
              Things I've built
            </h1>
          </div>

          {/* rolling counter */}
          <div className="flex items-baseline gap-1 font-mono text-faint">
            <span className="relative inline-flex h-9 overflow-hidden text-3xl leading-9 text-fg md:h-10 md:text-4xl md:leading-10">
              <AnimatePresence initial={false} custom={dir} mode="popLayout">
                <motion.span
                  key={active}
                  custom={dir}
                  variants={{
                    enter: (d: number) => ({ y: d > 0 ? "100%" : "-100%", opacity: 0 }),
                    center: { y: 0, opacity: 1 },
                    exit: (d: number) => ({ y: d > 0 ? "-100%" : "100%", opacity: 0 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  className="tabular-nums"
                >
                  {pad(active + 1)}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="text-sm">/ {pad(N)}</span>
          </div>
        </div>
      </Column>

      {/* stage */}
      <motion.div
        className="relative mx-auto mt-10 mb-10 w-full max-w-6xl touch-pan-y select-none md:mt-14 md:mb-16"
        onPanEnd={onPanEnd}
      >
        {/* perspective must live on the cards' direct parent, or they render flat */}
        <div className="relative h-[calc(min(78vw,560px)*0.625+4px)] [perspective:1100px] [perspective-origin:50%_35%]">
          <CenterLedge active={active} dir={dir} />
          {LIST.map((proj, i) => (
            <Card
              key={proj.name}
              p={proj}
              offset={offsetOf(i, active)}
              onSelect={() => go(offsetOf(i, active))}
            />
          ))}
        </div>
      </motion.div>

      {/* controls */}
      <Column className="mt-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center">
            {LIST.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show project ${i + 1}`}
                onClick={() => go(offsetOf(i, active))}
                className="group grid h-6 place-items-center px-0.5 cursor-pointer"
              >
                <motion.span
                  layout
                  className={cn(
                    "block h-1 rounded-full transition-colors",
                    i === active ? "w-6 bg-accent" : "w-2 bg-line-strong group-hover:bg-muted",
                  )}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {[
              { d: -1, Icon: FiArrowLeft, l: "Previous project" },
              { d: 1, Icon: FiArrowRight, l: "Next project" },
            ].map(({ d, Icon, l }) => (
              <motion.button
                key={d}
                type="button"
                aria-label={l}
                onClick={() => go(d)}
                whileTap={{ scale: 0.88, x: d * 3 }}
                className="grid size-10 place-items-center rounded-full border border-line-strong bg-ink/60 text-fg backdrop-blur transition-colors hover:border-accent hover:text-accent cursor-pointer"
              >
                <Icon size={16} />
              </motion.button>
            ))}
          </div>
        </div>
      </Column>

      {/* details */}
      <Column className="mt-8 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={active} exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}>
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-fg md:text-3xl">
              <RiseText text={p.name} />
            </h2>
            <motion.p
              className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.4 }}
            >
              {p.description}
            </motion.p>
            <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5">
              {techStack(p.stack).map(({ label, Icon, color }, i) => (
                <motion.li
                  key={label}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.22 + i * 0.05, type: "spring", stiffness: 500, damping: 26 }}
                  className="flex items-center gap-2 font-mono text-[12px] text-muted"
                >
                  {Icon && (
                    <Icon
                      aria-hidden
                      size={16}
                      // brand colours read a touch light on the pale theme
                      className="shrink-0 brightness-[0.85] dark:brightness-100"
                      style={color ? { color } : undefined}
                    />
                  )}
                  {label}
                </motion.li>
              ))}
            </ul>
            <motion.div
              className="mt-5 flex items-center gap-5 font-mono text-[13px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
            >
              {p.status !== "pending" && (
                <a
                  href={p.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-fg"
                >
                  {host(p.live) || "visit"}
                  <FiArrowUpRight
                    size={13}
                    className="text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              )}
              {p.code && (
                <a
                  href={p.code}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-fg"
                >
                  <FiGithub size={13} /> code
                </a>
              )}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </Column>

      <Column>
        <MetaBar className="py-8" />
      </Column>
    </div>
  );
};

export default Projects;
