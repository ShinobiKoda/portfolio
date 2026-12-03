import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  PointerEvent as ReactPointerEvent,
  RefObject,
  SVGProps,
} from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import type { MotionStyle, Transition } from "motion/react";
import { Ledge, MetaBar } from "@/components/ui/primitives";
import {
  isSnowSeason,
  useKicked,
  useSnowEnabled,
  useSnowSurface,
} from "@/components/snow/snowStore";
import { RESUME_URL, socials } from "@/data/site";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;
const DEPTH_SPRING = { stiffness: 50, damping: 18, mass: 0.9 } as const;
const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 } as const;
const TRAIL_SPRING = { stiffness: 420, damping: 34, mass: 0.5 } as const;

const MEDIA = {
  finePointer: "(hover: hover) and (pointer: fine)",
  wide: "(min-width: 1024px)",
} as const;

const ROLES = ["Full-Stack", "Engineer", "Designer"];
const HEADLINE_LINES = [
  "Building web products",
  "that feel fast, clear,",
  "and unmistakably crafted.",
];

const LETTER_CONTENT = {
  eyebrow: "Note from the desk",
  greeting: "Dear tomorrow,",
  stamp: "Sealed",
  postmark: "Lagos",
  seal: "P",
  sealing: "Sealed for tomorrow",
  counter: "Note",
  messages: [
    "Ship something a little faster, cleaner, and kinder to use than yesterday.",
    "Sweat the tiny transitions nobody names, until the whole product just feels right.",
    "Write code that the next engineer — or future me — will genuinely enjoy reading.",
    "Build with curiosity, stay grounded in the craft, and leave every detail sharper.",
  ],
};

const LETTER_TIMING = {
  perCharacter: 0.068,
  pauseAfterPunctuation: 0.34,
  beforeSeal: 1.4,
  press: 0.8,
  sealHold: 4.6,
};

const WRITTEN = {
  hidden: {
    opacity: 0,
    transform: "translateY(0.45em)",
    clipPath: "inset(0% 0% 100% 0%)",
  },
  shown: {
    opacity: 1,
    transform: "translateY(0em)",
    clipPath: "inset(-20% -5% -35% -5%)",
  },
};

const reveal = (
  reduceMotion: boolean | null,
  delay: number,
  duration = 1,
): Transition => (reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE });

const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
};

/* ─── SVG filter for hollow proof outline ────────────────────────── */
function InkOutlineFilter(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden
      focusable="false"
      className="absolute"
      {...props}
    >
      <filter id="ea-ink-outline">
        <feMorphology
          in="SourceAlpha"
          operator="erode"
          radius="2"
          result="inside"
        />
        <feComposite in="SourceGraphic" in2="inside" operator="out" />
      </filter>
    </svg>
  );
}

/* ─── Kerning-preserved masked kinetic word ──────────────────────── */
function measureKerning(element: HTMLElement, text: string) {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return [];
  const style = getComputedStyle(element);
  const shown =
    style.textTransform === "uppercase" ? text.toUpperCase() : text;
  context.font = `${style.fontWeight} 100px ${style.fontFamily}`;
  const width = (value: string) => context.measureText(value).width;

  return [...shown].map((letter, index) => {
    const next = shown[index + 1];
    return next ? (width(letter + next) - width(letter) - width(next)) / 100 : 0;
  });
}

function MaskedWord({
  text,
  delay,
  from,
  reverse = false,
}: {
  text: string;
  delay: number;
  from: "below" | "above";
  reverse?: boolean;
}) {
  const [kerning, setKerning] = useState<number[]>([]);
  const wordRef = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();

  const letters = [...text];
  const offset = from === "below" ? "105%" : "-105%";

  useEffect(() => {
    let active = true;
    document.fonts.ready.then(() => {
      if (active && wordRef.current) {
        setKerning(measureKerning(wordRef.current, text));
      }
    });
    return () => {
      active = false;
    };
  }, [text]);

  return (
    <span
      ref={wordRef}
      aria-hidden
      className="inline-block whitespace-nowrap"
    >
      {letters.map((letter, index) => {
        const order = reverse ? letters.length - 1 - index : index;
        return (
          <span
            key={`${letter}-${index}`}
            className="ea-letter-mask inline-block"
            style={
              kerning[index]
                ? { marginRight: `${kerning[index]}em` }
                : undefined
            }
          >
            <motion.span
              className="inline-block"
              initial={
                reduceMotion
                  ? { transform: "translateY(0%)" }
                  : { transform: `translateY(${offset})` }
              }
              animate={{ transform: "translateY(0%)" }}
              transition={reveal(reduceMotion, delay + order * 0.05, 1.0)}
            >
              {letter}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/* ─── Signature ink-flood pill button ────────────────────────────── */
function InkButton({
  label,
  icon = "right",
  to,
  href,
  className,
}: {
  label: string;
  icon?: "right" | "up-right";
  to?: string;
  href?: string;
  className?: string;
}) {
  const Arrow = icon === "up-right" ? FiArrowUpRight : FiArrowRight;
  const classes = cn(
    "ea-cta",
    icon === "up-right" && "ea-cta-diagonal",
    className,
  );

  const content = (
    <>
      <span>{label}</span>
      <span aria-hidden className="ea-cta-mark">
        <Arrow className="ea-cta-arrow ea-cta-arrow-out" size={15} />
        <Arrow className="ea-cta-arrow ea-cta-arrow-in" size={15} />
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={classes}
    >
      {content}
    </a>
  );
}

/* ─── Custom ink cursor ──────────────────────────────────────────── */
type CursorMode = "dot" | "link";

function modeFor(target: EventTarget | null): CursorMode {
  if (!(target instanceof Element)) return "dot";
  if (target.closest("a, button")) return "link";
  return "dot";
}

function InkCursor({
  containerRef,
}: {
  containerRef: RefObject<HTMLElement | null>;
}) {
  const [mode, setMode] = useState<CursorMode>("dot");
  const modeRef = useRef<CursorMode>("dot");

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const visible = useMotionValue(0);
  const trailX = useSpring(x, TRAIL_SPRING);
  const trailY = useSpring(y, TRAIL_SPRING);

  const dot = 10;
  const ring = 42;

  useEffect(() => {
    const hero = containerRef.current;
    if (!hero) return;

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = hero.getBoundingClientRect();
      const next = modeFor(event.target);
      x.set(event.clientX - rect.left);
      y.set(event.clientY - rect.top);
      visible.set(1);

      if (next !== modeRef.current) {
        modeRef.current = next;
        setMode(next);
      }
    };

    const handleLeave = () => visible.set(0);

    hero.addEventListener("pointermove", handleMove, { passive: true });
    hero.addEventListener("pointerleave", handleLeave);
    return () => {
      hero.removeEventListener("pointermove", handleMove);
      hero.removeEventListener("pointerleave", handleLeave);
    };
  }, [containerRef, x, y, visible]);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[60] overflow-hidden"
    >
      <motion.div
        className="absolute top-0 left-0"
        style={{ x: trailX, y: trailY, opacity: visible }}
      >
        <motion.div
          className="absolute rounded-full border-[1.5px] border-accent"
          style={{
            width: ring,
            height: ring,
            left: -ring / 2,
            top: -ring / 2,
          }}
          initial={{ transform: "scale(0.2)", opacity: 0 }}
          animate={
            mode === "link"
              ? { transform: "scale(1)", opacity: 1 }
              : { transform: "scale(0.2)", opacity: 0 }
          }
          transition={{ duration: 0.32, ease: EASE }}
        />
      </motion.div>

      <motion.div
        className="absolute top-0 left-0"
        style={{ x, y, opacity: visible }}
      >
        <motion.div
          className="absolute rounded-full bg-accent ring-2 ring-ink"
          style={{
            width: dot,
            height: dot,
            left: -dot / 2,
            top: -dot / 2,
          }}
          animate={{
            transform: mode === "dot" ? "scale(1)" : "scale(0.5)",
          }}
          transition={{ duration: 0.25, ease: EASE }}
        />
      </motion.div>
    </div>
  );
}

/* ─── Self-writing desk letter + 3D wax-sealed envelope ──────────── */
type Stage = "typing" | "pressing" | "sealing";

function tomorrowLabel() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const pad = (value: number) => String(value).padStart(2, "0");

function StudioEnvelope({ date }: { date: string }) {
  const reduceMotion = useReducedMotion();
  const timing = (delay: number, duration: number): Transition =>
    reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE };

  return (
    <span aria-hidden className="ea-envelope">
      <motion.span
        className="ea-envelope-letter"
        initial={{ transform: "translateY(-78%)" }}
        animate={{ transform: "translateY(6%)" }}
        transition={timing(0.2, 1.05)}
      />
      <span className="ea-envelope-side ea-envelope-left" />
      <span className="ea-envelope-side ea-envelope-right" />
      <span className="ea-envelope-bottom" />
      <motion.span
        className="ea-envelope-flap"
        initial={{ transform: "rotateX(180deg)", opacity: 0 }}
        animate={{ transform: "rotateX(0deg)", opacity: 1 }}
        transition={timing(1.2, 0.95)}
      >
        <span className="ea-envelope-flap-shape" />
      </motion.span>
      <motion.span
        className="ea-wax-seal"
        initial={{ transform: "scale(2.2)", opacity: 0 }}
        animate={{ transform: "scale(1)", opacity: 1 }}
        transition={timing(2.25, 0.55)}
      >
        {LETTER_CONTENT.seal}
      </motion.span>
      <motion.span
        className="ea-postmark"
        initial={{ transform: "scale(1.7) rotate(-34deg)", opacity: 0 }}
        animate={{ transform: "scale(1) rotate(-12deg)", opacity: 1 }}
        transition={timing(2.75, 0.55)}
      >
        <span>{LETTER_CONTENT.postmark}</span>
        <span className="ea-postmark-date">{date}</span>
      </motion.span>
    </span>
  );
}

function StudioLetter({ onScreen }: { onScreen: boolean }) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const [stage, setStage] = useState<Stage>("typing");
  const waitedRef = useRef({ step: "", ms: 0 });
  const reduceMotion = useReducedMotion();
  const snowLedge = useSnowSurface<HTMLDivElement>({
    inset: 12,
    maxDepth: 8,
    seed: 0.45,
  });

  const message = LETTER_CONTENT.messages[index];
  const shown = reduceMotion ? message : message.slice(0, typed);
  const finished = shown.length === message.length;
  const swap: Transition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.72, ease: EASE };

  useEffect(() => {
    if (reduceMotion || !onScreen) return;

    let delay: number;
    let step: () => void;

    if (stage === "typing" && typed < message.length) {
      const previous = message[typed - 1] ?? "";
      delay =
        LETTER_TIMING.perCharacter +
        (/[,.]/.test(previous) ? LETTER_TIMING.pauseAfterPunctuation : 0);
      step = () => setTyped((count) => count + 1);
    } else if (stage === "typing") {
      delay = LETTER_TIMING.beforeSeal;
      step = () => setStage("pressing");
    } else if (stage === "pressing") {
      delay = LETTER_TIMING.press;
      step = () => setStage("sealing");
    } else {
      delay = LETTER_TIMING.sealHold;
      step = () => {
        setIndex((current) => (current + 1) % LETTER_CONTENT.messages.length);
        setTyped(0);
        setStage("typing");
      };
    }

    const key = `${index}:${stage}:${typed}`;
    const waited = waitedRef.current.step === key ? waitedRef.current.ms : 0;
    const begun = performance.now() - waited;
    const timer = window.setTimeout(step, Math.max(0, delay * 1000 - waited));

    return () => {
      waitedRef.current = { step: key, ms: performance.now() - begun };
      window.clearTimeout(timer);
    };
  }, [reduceMotion, onScreen, index, stage, typed, message]);

  const dateLabel = tomorrowLabel();

  return (
    <motion.section
      aria-label={LETTER_CONTENT.eyebrow}
      className="ea-pad"
      initial={
        reduceMotion
          ? { clipPath: "inset(-10% -10% 0% -10%)" }
          : { clipPath: "inset(0% 0% 0% 100%)" }
      }
      animate={{ clipPath: "inset(-10% -10% 0% -10%)" }}
      transition={reveal(reduceMotion, 0.45, 1.1)}
    >
      <div
        ref={snowLedge}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px"
      />
      <p className="sr-only">{`${LETTER_CONTENT.greeting} ${LETTER_CONTENT.messages[0]}`}</p>

      <div aria-hidden className="ea-pad-inner">
        <AnimatePresence mode="wait" initial={false}>
          {stage !== "sealing" ? (
            <motion.div
              key={`sheet-${index}`}
              className="ea-letter-sheet"
              initial={{
                opacity: 0,
                transform: "translateY(24px) rotate(-1.2deg)",
              }}
              animate={{
                opacity: 1,
                transform: "translateY(0px) rotate(-1.2deg)",
              }}
              exit={{
                opacity: 0,
                transform: "translateY(36px) scale(0.95) rotate(-1.2deg)",
              }}
              transition={swap}
            >
              <p className="ea-letter-eyebrow">{LETTER_CONTENT.eyebrow}</p>
              <span
                className={cn(
                  "ea-letter-stamp",
                  finished && "is-ready",
                  stage === "pressing" && "is-pressed",
                )}
              >
                {LETTER_CONTENT.stamp}
              </span>
              <p className="ea-letter-greeting">{LETTER_CONTENT.greeting}</p>
              <p className="ea-letter-field">
                {shown}
                {stage === "typing" && !reduceMotion && (
                  <span className="ea-letter-caret" />
                )}
              </p>
              <p className="ea-letter-meta">
                {LETTER_CONTENT.counter} {pad(index + 1)} /{" "}
                {pad(LETTER_CONTENT.messages.length)}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={`envelope-${index}`}
              className="ea-letter-envelope-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: "65%", rotate: 8 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.85, ease: [0.6, 0, 0.35, 1] }
              }
            >
              <p className="ea-letter-eyebrow">
                {LETTER_CONTENT.sealing} · {dateLabel}
              </p>
              <StudioEnvelope date={dateLabel} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}

/* ─── Snow hint ──────────────────────────────────────────────────── */
function SnowHint() {
  const kicked = useKicked();
  const on = useSnowEnabled() && isSnowSeason();
  if (!on || kicked > 0) return null;
  return (
    <p className="mt-4 font-mono text-[11px] text-faint">
      <span className="pointer-coarse:hidden">
        psst — sweep your cursor across the snowy line ↑
      </span>
      <span className="hidden pointer-coarse:inline">
        psst — tap the snowy line ↑
      </span>
    </p>
  );
}

/* ─── Main Editorial Hero ────────────────────────────────────────── */
export default function EditorialHero() {
  const [spotReady, setSpotReady] = useState(false);
  const [onScreen, setOnScreen] = useState(true);

  const sectionRef = useRef<HTMLElement>(null);
  const nameStageRef = useRef<HTMLDivElement>(null);
  const spotOpenRef = useRef(false);

  const reduceMotion = useReducedMotion();
  const finePointer = useMediaQuery(MEDIA.finePointer);
  const isWide = useMediaQuery(MEDIA.wide);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const depthX = useSpring(pointerX, DEPTH_SPRING);
  const depthY = useSpring(pointerY, DEPTH_SPRING);
  const firstX = useTransform(depthX, (v) => v * -7);
  const firstY = useTransform(depthY, (v) => v * -3);
  const lastX = useTransform(depthX, (v) => v * -11);
  const lastY = useTransform(depthY, (v) => v * -3.5);

  const spotX = useMotionValue(0);
  const spotY = useMotionValue(0);
  const spotRadius = useMotionValue(0);
  const spotCentreX = useSpring(spotX, SPOT_SPRING);
  const spotCentreY = useSpring(spotY, SPOT_SPRING);
  const spotXVar = useMotionTemplate`${spotCentreX}px`;
  const spotYVar = useMotionTemplate`${spotCentreY}px`;
  const spotRadiusVar = useMotionTemplate`${spotRadius}px`;

  const depthActive = finePointer && !reduceMotion;
  const spotActive = depthActive && isWide && spotReady;
  const cursorActive = finePointer && !reduceMotion;

  const spotStyle = {
    "--ea-spot-x": spotXVar,
    "--ea-spot-y": spotYVar,
    "--ea-spot-r": spotRadiusVar,
  } as MotionStyle;

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setTimeout(() => setSpotReady(true), 1400);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let visible = true;
    const update = () => setOnScreen(visible && !document.hidden);

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });

    observer.observe(section);
    document.addEventListener("visibilitychange", update);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!depthActive || event.pointerType === "touch") return;

    pointerX.set((event.clientX / window.innerWidth) * 2 - 1);
    pointerY.set((event.clientY / window.innerHeight) * 2 - 1);

    if (!spotActive || !nameStageRef.current) return;

    const rect = nameStageRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (!spotOpenRef.current) {
      spotOpenRef.current = true;
      if (spotRadius.get() < 1) {
        spotCentreX.jump(x);
        spotCentreY.jump(y);
      }
      animate(spotRadius, 150, { duration: 0.6, ease: EASE });
    }

    spotX.set(x);
    spotY.set(y);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    spotOpenRef.current = false;
    animate(spotRadius, 0, { duration: 0.45, ease: EASE });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Praise Adebiyi"
      className={cn(
        "ea-hero relative flex flex-col justify-between pt-4 md:pt-8",
        cursorActive && "ea-has-cursor",
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <InkOutlineFilter />
      {cursorActive && <InkCursor containerRef={sectionRef} />}

      <div className="ea-wrap flex flex-1 flex-col justify-center">
        {/* Top Monumental Name Stage with printer's-proof outline spotlight */}
        <motion.div
          ref={nameStageRef}
          className="ea-name-stage"
          style={spotStyle}
        >
          <div className="ea-layer-base">
            <h1 className="ea-name font-sans font-black uppercase">
              <span className="sr-only">Praise Adebiyi</span>
              <motion.span
                className="ea-name-first text-accent"
                style={depthActive ? { x: firstX, y: firstY } : undefined}
              >
                <MaskedWord text="Praise" delay={0.08} from="below" />
              </motion.span>
              <motion.span
                className="ea-name-last text-fg"
                style={depthActive ? { x: lastX, y: lastY } : undefined}
              >
                <MaskedWord text="Adebiyi" delay={0.22} from="above" reverse />
              </motion.span>
            </h1>
          </div>

          {spotActive && (
            <div aria-hidden className="ea-layer-ink">
              <div className="ea-name font-sans font-black uppercase">
                <motion.span
                  className="ea-name-first ea-ink-first"
                  style={{ x: firstX, y: firstY }}
                >
                  Praise
                </motion.span>
                <motion.span
                  className="ea-name-last ea-ink-last"
                  style={{ x: lastX, y: lastY }}
                >
                  Adebiyi
                </motion.span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Lower Editorial Grid */}
        <div className="mt-8 grid grid-cols-1 items-end gap-10 lg:mt-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <motion.div
              className="flex flex-wrap items-center gap-x-4 gap-y-2"
              initial={reduceMotion ? WRITTEN.shown : WRITTEN.hidden}
              animate={WRITTEN.shown}
              transition={reveal(reduceMotion, 0.35, 0.9)}
            >
              <p className="flex flex-wrap items-center gap-[0.55em] text-[11px] font-medium tracking-[0.2em] text-fg uppercase">
                {ROLES.map((role, index) => (
                  <Fragment key={role}>
                    {index > 0 && (
                      <span aria-hidden className="text-accent">
                        /
                      </span>
                    )}
                    <span>{role}</span>
                  </Fragment>
                ))}
              </p>

              <span className="inline-flex items-center gap-2 font-mono text-[11px] text-muted">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
                </span>
                available for remote work
              </span>
            </motion.div>

            {/* <p className="mt-4 text-2xl leading-[1.12] font-medium tracking-[-0.02em] text-fg md:text-[28px]">
              {HEADLINE_LINES.map((line, index) => (
                <motion.span
                  key={line}
                  className="block"
                  initial={reduceMotion ? WRITTEN.shown : WRITTEN.hidden}
                  animate={WRITTEN.shown}
                  transition={reveal(reduceMotion, 0.45 + index * 0.09, 1)}
                >
                  {line}
                </motion.span>
              ))}
            </p> */}

            {/* <motion.hr
              className="my-5 h-[2px] w-14 origin-left border-0 bg-accent"
              initial={
                reduceMotion
                  ? { transform: "scaleX(1)" }
                  : { transform: "scaleX(0)" }
              }
              animate={{ transform: "scaleX(1)" }}
              transition={reveal(reduceMotion, 0.72, 0.85)}
            /> */}

            {/* <motion.p
              className="max-w-sm text-[15px] leading-relaxed text-muted"
              initial={
                reduceMotion
                  ? { opacity: 1, transform: "translateY(0px)" }
                  : { opacity: 0, transform: "translateY(10px)" }
              }
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              transition={reveal(reduceMotion, 0.8, 0.9)}
            >
              Specializing in Next.js, TypeScript and Supabase — turning
              ambitious ideas into reliable, production-ready software.
            </motion.p> */}

            <motion.div
              className="mt-7 flex flex-wrap items-center gap-3"
              initial={
                reduceMotion
                  ? { opacity: 1, transform: "translateY(0px)" }
                  : { opacity: 0, transform: "translateY(10px)" }
              }
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              transition={reveal(reduceMotion, 0.88, 0.85)}
            >
              <InkButton
                label="Explore projects"
                to="/projects"
                icon="up-right"
              />
              <InkButton label="Contact" to="/contact" icon="right" />
            </motion.div>

            <motion.div
              className="mt-8"
              initial={
                reduceMotion
                  ? { opacity: 1, transform: "translateY(0px)" }
                  : { opacity: 0, transform: "translateY(10px)" }
              }
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              transition={reveal(reduceMotion, 0.95, 0.85)}
            >
              <Ledge />
              <nav
                aria-label="Quick links"
                className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[13px] text-fg"
              >
                <a
                  href={RESUME_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ea-link inline-flex min-h-9 items-center"
                >
                  Résumé
                </a>
                {socials.map((s) => (
                  <Fragment key={s.href}>
                    <span aria-hidden className="text-accent">
                      /
                    </span>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ea-link inline-flex min-h-9 items-center"
                    >
                      {s.label.split(" ")[0]}
                    </a>
                  </Fragment>
                ))}
              </nav>
              <SnowHint />
            </motion.div>
          </div>

          <div className="hidden lg:block lg:col-span-7">
            {isWide && <StudioLetter onScreen={onScreen} />}
          </div>
        </div>
      </div>

      <div className="ea-wrap">
        <MetaBar className="mt-12 pb-8 lg:mt-14" />
      </div>
    </section>
  );
}

