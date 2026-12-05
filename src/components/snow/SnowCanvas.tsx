import { useEffect, useRef } from "react";
import { largeViewportHeight } from "@/lib/viewport";
import { addKicked, BIN, ensureBins, insetOf, seedSurface, surfaces, type Surface } from "./snowStore";

/* ──────────────────────────────────────────────────────────────
 * One fixed, pointer-transparent canvas that:
 *  • drifts layered snowflakes with wind gusts + parallax depth
 *  • lets near flakes settle on registered surfaces (heightmaps)
 *  • relaxes piles to an angle of repose; overflow drops off edges
 *  • lets the pointer kick snow off ledges (clumps + powder puff)
 * ────────────────────────────────────────────────────────────── */

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  freq: number;
  phase: number;
  alpha: number;
  depth: number;
}

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  powder: boolean;
}

const GRAVITY = 980;
const REGROW_S = 2.6; // how long fresh snow takes to resettle after a shake
const REPOSE = 1.5; // max height diff (px) between neighbouring bins
const NAV_H = 64;
const MAX_BITS = 700;
/** Height of the bottom-pinned canvas that holds the ground pile. */
const GROUND_H = 40;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function makeSprite(rgb: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, `rgba(${rgb},1)`);
  grad.addColorStop(0.35, `rgba(${rgb},0.85)`);
  grad.addColorStop(0.7, `rgba(${rgb},0.25)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

export default function SnowCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const groundRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const groundCanvas = groundRef.current;
    if (!canvas || !groundCanvas) return;
    const ctx = canvas.getContext("2d");
    const gctx = groundCanvas.getContext("2d");
    if (!ctx || !gctx) return;

    const darkSprite = makeSprite("255,255,255");
    // on the light gray theme, white flakes vanish — use a cool slate
    const lightSprite = makeSprite("128,142,164");
    let sprite = darkSprite;
    let dark = true;
    let W = 0;
    let H = 0;
    let dpr = 1;
    const flakes: Flake[] = [];
    const bits: Bit[] = [];

    const spawnFlake = (f: Partial<Flake> = {}, top = false): Flake => {
      const depth = Math.pow(Math.random(), 1.7);
      return {
        x: rand(-20, W + 20),
        y: top ? rand(-40, -4) : rand(-20, H),
        r: 0.55 + depth * 2.1,
        vy: 22 + depth * 62 + rand(-5, 5),
        sway: 6 + depth * 18,
        freq: rand(0.4, 1.2),
        phase: rand(0, Math.PI * 2),
        alpha: 0.22 + depth * 0.6,
        depth,
        ...f,
      };
    };

    const resize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = window.innerWidth;
      // large-viewport height: stable while mobile toolbars slide
      const nextH = largeViewportHeight();
      if (nextW === W && nextH === H && nextDpr === dpr) return;
      dpr = nextDpr;
      W = nextW;
      H = nextH;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      groundCanvas.width = Math.round(W * dpr);
      groundCanvas.height = Math.round(GROUND_H * dpr);
      const target = Math.round(
        Math.min(240, Math.max(55, (W * H) / 7500)),
      );
      while (flakes.length < target) flakes.push(spawnFlake());
      flakes.length = target;
    };
    resize();
    window.addEventListener("resize", resize);

    /* ─── Pointer tracking ───────────────────────────────────── */
    const ptr = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0, down: false };
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(8, now - ptr.t);
      if (now - ptr.t < 120) {
        // smoothed velocity in px/s
        ptr.vx = ptr.vx * 0.4 + (((e.clientX - ptr.x) / dt) * 1000) * 0.6;
        ptr.vy = ptr.vy * 0.4 + (((e.clientY - ptr.y) / dt) * 1000) * 0.6;
      } else {
        ptr.vx = ptr.vy = 0;
      }
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.t = now;
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      ptr.down = true;
    };
    const onLeave = () => {
      ptr.x = ptr.y = -1e4;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    /* ─── Snow pile helpers ──────────────────────────────────── */
    const deposit = (s: Surface, lx: number, amount: number) => {
      const c = lx / BIN;
      const i0 = Math.round(c);
      for (let k = -3; k <= 3; k++) {
        const i = i0 + k;
        if (i < 0 || i >= s.bins.length) continue;
        const w = Math.exp(-((i - c) ** 2) / 3);
        s.bins[i] = Math.min(s.caps[i], s.bins[i] + amount * w);
      }
    };

    const emitBits = (
      x: number,
      y: number,
      count: number,
      vx: number,
      vy: number,
      spread: number,
    ) => {
      for (let n = 0; n < count && bits.length < MAX_BITS; n++) {
        bits.push({
          x: x + rand(-spread, spread),
          y: y + rand(-2, 1),
          vx: vx + rand(-50, 50),
          vy: vy + rand(-80, 30),
          r: rand(0.7, 1.9),
          alpha: rand(0.75, 1),
          life: 1,
          powder: false,
        });
      }
      // a soft puff of powder
      const puffs = Math.min(4, Math.ceil(count / 4));
      for (let n = 0; n < puffs && bits.length < MAX_BITS; n++) {
        bits.push({
          x: x + rand(-spread, spread),
          y: y - rand(0, 3),
          vx: vx * 0.25 + rand(-25, 25),
          vy: vy * 0.15 - rand(5, 25),
          r: rand(3, 7),
          alpha: rand(0.12, 0.22),
          life: 1,
          powder: true,
        });
      }
    };

    const relax = (s: Surface, left: number, base: number) => {
      const b = s.bins;
      const n = b.length;
      for (let i = 0; i < n - 1; i++) {
        const d = b[i] - b[i + 1];
        if (d > REPOSE) {
          const m = (d - REPOSE) * 0.3;
          b[i] -= m;
          b[i + 1] += m;
        } else if (d < -REPOSE) {
          const m = (-d - REPOSE) * 0.3;
          b[i + 1] -= m;
          b[i] += m;
        }
      }
      // Edges: the outside world has height 0, so steep ends shed snow
      const edgeMax = REPOSE * 1.6;
      if (n > 1 && b[0] > edgeMax) {
        const m = (b[0] - edgeMax) * 0.2;
        b[0] -= m;
        s.spillL += m;
      }
      if (n > 1 && b[n - 1] > edgeMax) {
        const m = (b[n - 1] - edgeMax) * 0.2;
        b[n - 1] -= m;
        s.spillR += m;
      }
      if (s.spillL > 1.2) {
        emitBits(left - 1, base - b[0], 2, rand(-30, -8), 0, 1.5);
        s.spillL = 0;
      }
      if (s.spillR > 1.2) {
        emitBits(left + n * BIN + 1, base - b[n - 1], 2, rand(8, 30), 0, 1.5);
        s.spillR = 0;
      }
    };

    const drawPile = (c: CanvasRenderingContext2D, s: Surface, left: number, base: number) => {
      const n = s.bins.length;
      let peak = 0;
      for (let i = 0; i < n; i++) if (s.bins[i] > peak) peak = s.bins[i];
      if (peak < 0.35) return;

      const grad = c.createLinearGradient(0, base - peak, 0, base + 1);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.55, dark ? "#eef2f8" : "#f8fafc");
      grad.addColorStop(1, dark ? "#c9d2df" : "#d9e0ea");
      c.fillStyle = grad;

      c.beginPath();
      c.moveTo(left - 1, base + 1);
      c.lineTo(left - 1, base - Math.min(s.bins[0], 1.2));
      let px = left;
      let py = base - s.bins[0];
      c.lineTo(px, py);
      for (let i = 1; i < n; i++) {
        const x = left + i * BIN + BIN / 2;
        const y = base - s.bins[i];
        c.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        px = x;
        py = y;
      }
      const right = left + n * BIN;
      c.lineTo(right, base - s.bins[n - 1]);
      c.lineTo(right + 1, base - Math.min(s.bins[n - 1], 1.2));
      c.lineTo(right + 1, base + 1);
      c.closePath();

      c.shadowColor = dark ? "rgba(200, 215, 240, 0.25)" : "rgba(60, 70, 90, 0.28)";
      c.shadowBlur = dark ? 6 : 4;
      c.fill();
      c.shadowBlur = 0;
    };

    /* ─── Main loop ──────────────────────────────────────────── */
    interface Live {
      s: Surface;
      left: number;
      base: number;
      top: number;
    }
    const live: Live[] = [];
    let wind = 0;
    let windTarget = 0;
    let windTimer = 0;
    let last = performance.now();
    let raf = 0;
    let t = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      dark = document.documentElement.classList.contains("dark");
      sprite = dark ? darkSprite : lightSprite;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      // gusty wind random walk
      windTimer -= dt;
      if (windTimer <= 0) {
        windTarget = rand(-22, 30);
        windTimer = rand(3, 8);
      }
      wind += (windTarget - wind) * Math.min(1, dt * 0.6);

      // gather on-screen ledges
      live.length = 0;
      for (const s of surfaces) {
        if (!s.visible || !s.el.isConnected) continue;
        const r = s.el.getBoundingClientRect();
        // ledges tucked under the fixed nav (or not laid out yet) are skipped
        if (r.width < 8 || r.top < NAV_H - 24 || r.top > H + 40) continue;
        ensureBins(s, r.width);
        seedSurface(s);
        live.push({
          s,
          left: r.left + insetOf(s, r.width),
          base: r.top + s.offsetY + s.offsetRatio * r.height,
          top: r.top,
        });
      }

      // shaken ledges: fling the whole pile, then let snow resettle
      for (const L of live) {
        const { s, left, base } = L;
        if (s.shake) {
          const dir = s.shake;
          const CHUNK = 4;
          for (let i = 0; i < s.bins.length; i += CHUNK) {
            let sum = 0;
            let peak = 0;
            for (let k = i; k < Math.min(s.bins.length, i + CHUNK); k++) {
              sum += s.bins[k];
              peak = Math.max(peak, s.bins[k]);
              s.bins[k] = 0;
            }
            const count = Math.round(sum * 0.25);
            if (count < 1) continue;
            emitBits(
              left + (i + CHUNK / 2) * BIN,
              base - peak * 0.5,
              count,
              dir * rand(220, 460),
              -rand(40, 170),
              (CHUNK * BIN) / 2,
            );
          }
          s.shake = 0;
          s.spillL = s.spillR = 0;
          s.regrowDelay = 0.45;
          s.regrow = REGROW_S;
        } else if (s.regrowDelay > 0) {
          s.regrowDelay -= dt;
        } else if (s.regrow > 0) {
          // heavier settling than normal snowfall, easing off as the pile builds
          s.regrow -= dt;
          const ease = Math.max(0, s.regrow / REGROW_S);
          const drops = Math.round(dt * 420 * (0.4 + ease));
          const span = s.bins.length * BIN;
          for (let n = 0; n < drops; n++) deposit(s, rand(0, span), rand(0.25, 0.6));
        }
      }

      // pointer kicks
      const pSpeed = Math.hypot(ptr.vx, ptr.vy);
      const moving = now - ptr.t < 60 && pSpeed > 120;
      if (moving || ptr.down) {
        for (const L of live) {
          const { s, left, base } = L;
          const radius = ptr.down ? 26 : 16 + Math.min(14, pSpeed / 120);
          const lx = ptr.x - left;
          if (lx < -radius || lx > s.bins.length * BIN + radius) continue;
          if (ptr.y < base - s.maxDepth - 14 || ptr.y > base + 14) continue;
          const i0 = Math.max(0, Math.floor((lx - radius) / BIN));
          const i1 = Math.min(s.bins.length - 1, Math.ceil((lx + radius) / BIN));
          const strength = ptr.down ? 0.85 : Math.min(0.75, pSpeed / 2400);
          for (let i = i0; i <= i1; i++) {
            const h = s.bins[i];
            if (h < 0.3) continue;
            const bx = left + i * BIN + BIN / 2;
            const fall = 1 - Math.abs(bx - ptr.x) / radius;
            if (fall <= 0) continue;
            const take = h * strength * fall;
            s.bins[i] -= take;
            const count = Math.round(take * 0.9 + (Math.random() < take % 1 ? 1 : 0));
            if (count > 0) {
              const kickVx = ptr.down ? rand(-90, 90) : ptr.vx * 0.45;
              const kickVy = ptr.down
                ? -rand(160, 320)
                : -rand(90, 200) - Math.abs(ptr.vy) * 0.15 - pSpeed * 0.08;
              emitBits(bx, base - h, count, kickVx, kickVy, BIN);
              addKicked(count);
            }
          }
        }
      }
      ptr.down = false;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // ── falling flakes
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const prevY = f.y;
        f.y += f.vy * dt;
        f.x += (wind * (0.35 + f.depth) + Math.sin(t * f.freq + f.phase) * f.sway) * dt;

        if (f.depth > 0.45) {
          for (const L of live) {
            const { s, left, base } = L;
            if (L.top < NAV_H) continue;
            const lx = f.x - left;
            if (lx < 0 || lx >= s.bins.length * BIN) continue;
            const surfaceY = base - s.bins[Math.floor(lx / BIN)];
            if (prevY < surfaceY && f.y >= surfaceY) {
              if (Math.random() < 0.65) {
                deposit(s, lx, f.r * 0.9);
                flakes[i] = spawnFlake({}, true);
              }
              break;
            }
          }
        }

        if (f.y > H + 10 || f.x < -40 || f.x > W + 40) {
          flakes[i] = spawnFlake(
            f.x < -40 ? { x: W + 10 } : f.x > W + 40 ? { x: -10 } : {},
            true,
          );
          if (f.x < -40 || f.x > W + 40) flakes[i].y = rand(-20, H * 0.6);
          continue;
        }

        const size = f.r * 2.6;
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(sprite, f.x - size, f.y - size, size * 2, size * 2);
      }

      // ── kicked clumps + powder
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        const prevY = b.y;
        if (b.powder) {
          b.vx *= 1 - dt * 2.2;
          b.vy = b.vy * (1 - dt * 2.2) + 18 * dt;
          b.life -= dt * 1.4;
          b.r += dt * 6;
        } else {
          b.vx = b.vx * (1 - dt * 0.9) + wind * dt * 0.8;
          b.vy += GRAVITY * dt;
          b.vy *= 1 - dt * 0.6;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        let gone = b.life <= 0 || b.y > H + 20;
        if (!gone && !b.powder && b.vy > 0) {
          for (const L of live) {
            const { s, left, base } = L;
            const lx = b.x - left;
            if (lx < 0 || lx >= s.bins.length * BIN) continue;
            const surfaceY = base - s.bins[Math.floor(lx / BIN)];
            if (prevY < surfaceY && b.y >= surfaceY) {
              deposit(s, lx, b.r * 0.55);
              gone = true;
              break;
            }
          }
        }
        if (gone) {
          bits[i] = bits[bits.length - 1];
          bits.pop();
          continue;
        }

        if (b.powder) {
          const size = b.r * 2;
          ctx.globalAlpha = b.alpha * b.life;
          ctx.drawImage(sprite, b.x - size, b.y - size, size * 2, size * 2);
        } else {
          ctx.globalAlpha = b.alpha;
          ctx.fillStyle = dark ? "#f6f9ff" : "#a9b4c6";
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // ── settled snow on ledges
      gctx.setTransform(1, 0, 0, 1, 0, 0);
      gctx.clearRect(0, 0, groundCanvas.width, groundCanvas.height);
      for (const L of live) {
        const { s, left, base } = L;
        relax(s, left, base);
        if (s.anchor === "bottom") {
          // Paint in the pinned canvas's own space, baseline at its bottom,
          // so a stale rect mid-scroll can't lift the pile off the edge.
          const shift = base - (GROUND_H - 1);
          gctx.setTransform(dpr, 0, 0, dpr, 0, -shift * dpr);
          drawPile(gctx, s, left, base);
        } else {
          drawPile(ctx, s, left, base);
        }
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      {/* sized to the large viewport so toolbar slides never stretch it */}
      <canvas
        ref={ref}
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-lvh w-full"
      />
      {/* the ground pile rides the screen's bottom edge */}
      <canvas
        ref={groundRef}
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 w-full"
        style={{ height: GROUND_H }}
      />
    </>
  );
}
