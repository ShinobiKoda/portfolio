import { useEffect, useRef } from "react";
import { largeViewportHeight } from "@/lib/viewport";

/* ──────────────────────────────────────────────────────────────
 * Living topographic map (non-winter background).
 * A 3D simplex-noise height field is contoured with marching squares
 * every frame; the cursor raises a hill so contour rings bloom around
 * it (tinted with the accent). With no pointer, the hill wanders.
 * ────────────────────────────────────────────────────────────── */

const GRAD3 = new Float32Array([
  1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0,
  -1, 0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1,
]);

function makeNoise3(seed = 42) {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let s = seed;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const r = s % (i + 1);
    [p[i], p[r]] = [p[r], p[i]];
  }
  const perm = new Uint8Array(512);
  const pm12 = new Uint8Array(512);
  for (let i = 0; i < 512; i++) {
    perm[i] = p[i & 255];
    pm12[i] = perm[i] % 12;
  }
  const F3 = 1 / 3;
  const G3 = 1 / 6;
  const corner = (x: number, y: number, z: number, gi: number) => {
    let t = 0.6 - x * x - y * y - z * z;
    if (t < 0) return 0;
    gi *= 3;
    t *= t;
    return t * t * (GRAD3[gi] * x + GRAD3[gi + 1] * y + GRAD3[gi + 2] * z);
  };
  return (xin: number, yin: number, zin: number) => {
    const s0 = (xin + yin + zin) * F3;
    const i = Math.floor(xin + s0);
    const j = Math.floor(yin + s0);
    const k = Math.floor(zin + s0);
    const t = (i + j + k) * G3;
    const x0 = xin - (i - t);
    const y0 = yin - (j - t);
    const z0 = zin - (k - t);
    let i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) {
      if (y0 >= z0) [i1, j1, k1, i2, j2, k2] = [1, 0, 0, 1, 1, 0];
      else if (x0 >= z0) [i1, j1, k1, i2, j2, k2] = [1, 0, 0, 1, 0, 1];
      else [i1, j1, k1, i2, j2, k2] = [0, 0, 1, 1, 0, 1];
    } else {
      if (y0 < z0) [i1, j1, k1, i2, j2, k2] = [0, 0, 1, 0, 1, 1];
      else if (x0 < z0) [i1, j1, k1, i2, j2, k2] = [0, 1, 0, 0, 1, 1];
      else [i1, j1, k1, i2, j2, k2] = [0, 1, 0, 1, 1, 0];
    }
    const ii = i & 255;
    const jj = j & 255;
    const kk = k & 255;
    return (
      32 *
      (corner(x0, y0, z0, pm12[ii + perm[jj + perm[kk]]]) +
        corner(x0 - i1 + G3, y0 - j1 + G3, z0 - k1 + G3, pm12[ii + i1 + perm[jj + j1 + perm[kk + k1]]]) +
        corner(x0 - i2 + 2 * G3, y0 - j2 + 2 * G3, z0 - k2 + 2 * G3, pm12[ii + i2 + perm[jj + j2 + perm[kk + k2]]]) +
        corner(x0 - 1 + 3 * G3, y0 - 1 + 3 * G3, z0 - 1 + 3 * G3, pm12[ii + 1 + perm[jj + 1 + perm[kk + 1]]]))
    );
  };
}

// marching-squares segments per case; edges: 0 top, 1 right, 2 bottom, 3 left
const CASES: number[][] = [
  [],
  [3, 2],
  [2, 1],
  [3, 1],
  [0, 1],
  [3, 0, 2, 1],
  [0, 2],
  [3, 0],
  [3, 0],
  [0, 2],
  [0, 1, 3, 2],
  [0, 1],
  [3, 1],
  [2, 1],
  [3, 2],
  [],
];

const LEVEL_START = -1.05;
const LEVEL_STEP = 0.13;
const LEVELS = 22;

export default function TopoBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const noise = makeNoise3(1337);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let S = 12;
    let cols = 0;
    let rows = 0;
    let field = new Float32Array(0);

    let colors = { line: "", strong: "", accent: "" };
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      colors = {
        line: cs.getPropertyValue("--c-line").trim(),
        strong: cs.getPropertyValue("--c-line-strong").trim(),
        accent: cs.getPropertyValue("--c-accent").trim(),
      };
    };
    readColors();
    const mo = new MutationObserver(readColors);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const resize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = window.innerWidth;
      // large-viewport height: stable while mobile toolbars slide
      const nextH = largeViewportHeight();
      if (nextW === W && nextH === H && nextDpr === dpr) return;
      dpr = nextDpr;
      W = nextW;
      H = nextH;
      S = W < 700 ? 14 : 12;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      cols = Math.ceil(W / S) + 1;
      rows = Math.ceil(H / S) + 1;
      field = new Float32Array(cols * rows);
    };
    resize();
    window.addEventListener("resize", resize);

    // pointer-driven hill (wanders when idle)
    const target = { x: W * 0.7, y: H * 0.35, t: -1e9 };
    const hill = { x: W * 0.7, y: H * 0.35, amp: 0 };
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      target.t = performance.now();
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let last = 0;
    let time = Math.random() * 100;

    const draw = (now: number) => {
      const idle = now - target.t > 2500;
      const tx = idle ? W * (0.5 + 0.32 * Math.sin(time * 0.11)) : target.x;
      const ty = idle ? H * (0.45 + 0.25 * Math.sin(time * 0.17 + 1)) : target.y;
      hill.x += (tx - hill.x) * 0.06;
      hill.y += (ty - hill.y) * 0.06;
      hill.amp += ((idle ? 0.45 : 0.85) - hill.amp) * 0.04;

      const z = time * 0.045;
      const r2 = 2 * 150 * 150;
      for (let j = 0; j < rows; j++) {
        const y = j * S;
        for (let i = 0; i < cols; i++) {
          const x = i * S;
          const dx = x - hill.x;
          const dy = y - hill.y;
          field[j * cols + i] =
            noise(x * 0.0017, y * 0.0017, z) +
            0.35 * noise(x * 0.0042, y * 0.0042, z * 1.6 + 9) +
            hill.amp * Math.exp(-(dx * dx + dy * dy) / r2);
        }
      }

      const paths: Path2D[] = Array.from({ length: LEVELS }, () => new Path2D());
      for (let j = 0; j < rows - 1; j++) {
        for (let i = 0; i < cols - 1; i++) {
          const a = field[j * cols + i];
          const b = field[j * cols + i + 1];
          const c = field[(j + 1) * cols + i + 1];
          const d = field[(j + 1) * cols + i];
          const lo = Math.min(a, b, c, d);
          const hi = Math.max(a, b, c, d);
          let k0 = Math.ceil((lo - LEVEL_START) / LEVEL_STEP);
          let k1 = Math.floor((hi - LEVEL_START) / LEVEL_STEP);
          if (k0 < 0) k0 = 0;
          if (k1 > LEVELS - 1) k1 = LEVELS - 1;
          const x0 = i * S;
          const y0 = j * S;
          for (let k = k0; k <= k1; k++) {
            const l = LEVEL_START + k * LEVEL_STEP;
            const idx = (a > l ? 8 : 0) | (b > l ? 4 : 0) | (c > l ? 2 : 0) | (d > l ? 1 : 0);
            const segs = CASES[idx];
            for (let s = 0; s < segs.length; s += 2) {
              const p = paths[k];
              for (let e = 0; e < 2; e++) {
                const edge = segs[s + e];
                let px: number;
                let py: number;
                if (edge === 0) {
                  px = x0 + (S * (l - a)) / (b - a);
                  py = y0;
                } else if (edge === 1) {
                  px = x0 + S;
                  py = y0 + (S * (l - b)) / (c - b);
                } else if (edge === 2) {
                  px = x0 + (S * (l - d)) / (c - d);
                  py = y0 + S;
                } else {
                  px = x0;
                  py = y0 + (S * (l - a)) / (d - a);
                }
                if (e === 0) p.moveTo(px, py);
                else p.lineTo(px, py);
              }
            }
          }
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      for (let k = 0; k < LEVELS; k++) {
        ctx.strokeStyle = k % 4 === 0 ? colors.strong : colors.line;
        ctx.stroke(paths[k]);
      }

      // accent rings around the hill
      ctx.save();
      ctx.beginPath();
      ctx.arc(hill.x, hill.y, 220, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalAlpha = 0.55 * Math.min(1, hill.amp / 0.6);
      ctx.strokeStyle = colors.accent;
      for (let k = 0; k < LEVELS; k++) ctx.stroke(paths[k]);
      ctx.restore();
    };

    if (reduced) {
      draw(performance.now());
    } else {
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (now - last < 33) return; // ~30fps is plenty for a backdrop
        time += Math.min(0.1, (now - last) / 1000);
        last = now;
        draw(now);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <canvas
        ref={ref}
        className="absolute inset-x-0 top-0 h-lvh w-full [mask-image:radial-gradient(ellipse_120%_100%_at_50%_40%,black_35%,transparent_100%)]"
      />
      {/* soft warm glow so the map isn't flat */}
      <div className="absolute -right-[10%] -top-[15%] h-[60vh] w-[55vw] rounded-full bg-accent/[0.07] blur-3xl" />
    </div>
  );
}
