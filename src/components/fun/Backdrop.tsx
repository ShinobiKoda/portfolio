import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { isSnowSeason } from "../snow/snowStore";
import TopoBackdrop from "./TopoBackdrop";

/* ──────────────────────────────────────────────────────────────
 * Christmas season (Dec–Jan 6): an illustrated snowy valley — aurora,
 * stars, moon/sun, snow-capped ridges, swaying pines, a cabin with a
 * warm window and chimney smoke. Three ridges drift with the cursor for parallax. Colours come
 * from CSS vars so everything follows the theme.
 * ────────────────────────────────────────────────────────────── */

const tree = (x: number, y: number, h: number) => {
  const w = h * 0.56;
  return `M${x} ${y - h}L${x + w * 0.3} ${y - h * 0.64}L${x + w * 0.17} ${y - h * 0.64}L${x + w * 0.41} ${y - h * 0.32}L${x + w * 0.25} ${y - h * 0.32}L${x + w * 0.5} ${y - h * 0.08}L${x - w * 0.5} ${y - h * 0.08}L${x - w * 0.25} ${y - h * 0.32}L${x - w * 0.41} ${y - h * 0.32}L${x - w * 0.17} ${y - h * 0.64}L${x - w * 0.3} ${y - h * 0.64}Z M${x - 1.6} ${y - h * 0.09}h3.2v${h * 0.12}h-3.2Z`;
};

const FAR =
  "M-60 200L40 150L110 172L190 112L250 150L330 118L400 158L470 128L560 74L630 132L700 112L780 150L880 84L950 136L1030 106L1110 148L1200 92L1280 138L1350 116L1440 150L1500 140V320H-60Z";
const CAPS = [
  "M172 125L190 112L208 126L199 122L190 130L181 122Z",
  "M540 88L560 74L580 89L570 85L560 93L550 85Z",
  "M861 98L880 84L899 99L889 95L880 103L871 95Z",
  "M1181 106L1200 92L1219 107L1209 103L1200 111L1191 103Z",
];
const MID =
  "M-60 232C100 196 240 202 380 216S640 174 800 186S1060 222 1200 198S1400 178 1500 196V320H-60Z";
const NEAR =
  "M-60 276C150 250 320 254 480 266S820 284 1000 262S1320 244 1500 266V320H-60Z";

const MID_TREES: [number, number, number][] = [
  [300, 210, 26],
  [330, 213, 20],
  [640, 186, 24],
  [668, 183, 30],
  [1120, 212, 22],
  [1150, 207, 28],
];
const NEAR_TREES: [number, number, number][] = [
  [70, 266, 44],
  [118, 262, 34],
  [158, 260, 50],
  [560, 270, 30],
  [1220, 252, 46],
  [1268, 250, 36],
  [1330, 251, 54],
  [1392, 256, 38],
];

// deterministic pseudo-random so the sky is the same on every visit
const rand = (() => {
  let seed = 7;
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
})();

const STARS = Array.from({ length: 46 }, () => ({
  left: rand() * 100,
  top: rand() * 55,
  size: rand() < 0.15 ? 2 : 1,
  delay: rand() * 6,
  dur: 3 + rand() * 4,
}));

function Stars() {
  return (
    <div className="absolute inset-0 hidden dark:block">
      {STARS.map((s, i) => (
        <span
          key={i}
          className="bd-twinkle absolute rounded-full bg-fg"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dur}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Christmas landscape — the rest of the year gets the topo map. */
export default function Backdrop() {
  return isSnowSeason() ? <WinterScene /> : <TopoBackdrop />;
}

function WinterScene() {
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 40, damping: 18 });
  const sy = useSpring(py, { stiffness: 40, damping: 18 });

  const farX = useTransform(sx, (v) => v * -6);
  const midX = useTransform(sx, (v) => v * -14);
  const nearX = useTransform(sx, (v) => v * -26);
  const skyX = useTransform(sx, (v) => v * 8);
  const skyY = useTransform(sy, (v) => v * 6);

  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: PointerEvent) => {
      px.set((e.clientX / window.innerWidth) * 2 - 1);
      py.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [px, py]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* aurora */}
      <div className="bd-aurora-a absolute -left-[10%] -top-[20%] h-[60vh] w-[70vw] rounded-full blur-3xl" />
      <div className="bd-aurora-b absolute right-[-15%] top-[-10%] h-[55vh] w-[60vw] rounded-full blur-3xl" />

      <Stars />

      {/* moon (dark) / sun (light) */}
      <motion.div style={{ x: skyX, y: skyY }} className="absolute right-[5%] top-[9%] md:right-[12%] md:top-[16%]">
        <div className="bd-orb relative size-14 rounded-full md:size-20">
          <span className="absolute left-[22%] top-[30%] hidden size-[18%] rounded-full bg-black/10 dark:block" />
          <span className="absolute left-[55%] top-[52%] hidden size-[12%] rounded-full bg-black/10 dark:block" />
          <span className="absolute left-[48%] top-[18%] hidden size-[8%] rounded-full bg-black/10 dark:block" />
        </div>
      </motion.div>

      {/* landscape */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-[34vh] max-h-[360px] min-h-[210px] w-full"
      >
        <defs>
          <radialGradient id="bd-window-glow">
            <stop offset="0" stopColor="var(--c-accent)" stopOpacity="0.55" />
            <stop offset="1" stopColor="var(--c-accent)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <motion.g style={{ x: farX }}>
          <path d={FAR} fill="var(--bd-far)" />
          {CAPS.map((d) => (
            <path key={d} d={d} fill="var(--bd-cap)" />
          ))}
        </motion.g>

        <motion.g style={{ x: midX }}>
          <path d={MID} fill="var(--bd-mid)" />
          {MID_TREES.map(([x, y, h], i) => (
            <path
              key={i}
              d={tree(x, y, h)}
              fill="var(--bd-tree-mid)"
              className="bd-sway"
              style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${i * 0.7}s` }}
            />
          ))}

          {/* cabin */}
          <g>
            <circle cx="917" cy="190" r="34" fill="url(#bd-window-glow)" className="bd-flicker" />
            <rect x="896" y="176" width="44" height="26" rx="1.5" fill="var(--bd-tree-mid)" />
            <path d="M889 178L918 157L947 178Z" fill="var(--bd-tree-mid)" />
            <path
              d="M889 178L918 157L947 178"
              fill="none"
              stroke="var(--bd-cap)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <rect x="930" y="158" width="7" height="14" fill="var(--bd-tree-mid)" />
            <rect x="904" y="184" width="10" height="9" rx="1" fill="var(--c-accent)" className="bd-flicker" />
            <rect x="922" y="186" width="8" height="16" rx="1" fill="var(--bd-far)" />
            {[0, 1, 2].map((i) => (
              <circle
                key={i}
                cx="933.5"
                cy="152"
                r="4"
                fill="var(--bd-smoke)"
                className="bd-smoke"
                style={{ animationDelay: `${i * 1.6}s` }}
              />
            ))}
          </g>
        </motion.g>

        <motion.g style={{ x: nearX }}>
          <path d={NEAR} fill="var(--bd-near)" />
          {NEAR_TREES.map(([x, y, h], i) => (
            <path
              key={i}
              d={tree(x, y, h)}
              fill="var(--bd-tree-near)"
              className="bd-sway"
              style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${i * 0.45}s` }}
            />
          ))}
        </motion.g>
      </svg>
    </div>
  );
}
