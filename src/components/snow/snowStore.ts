import { useCallback, useSyncExternalStore } from "react";

/* ──────────────────────────────────────────────────────────────
 * Snow surfaces: any element can register itself as a ledge that
 * snow settles on. The SnowCanvas engine reads this registry every
 * frame; heightmaps live here so they survive canvas re-mounts.
 * ────────────────────────────────────────────────────────────── */

export interface SurfaceOptions {
  /** Horizontal inset (px) on both sides — match the element's border radius. */
  inset?: number;
  /** Maximum snow depth in px. */
  maxDepth?: number;
  /** Vertical offset of the ledge relative to the element's top edge. */
  offsetY?: number;
  /** Extra offset as a fraction of the element's height (e.g. cap-height of text). */
  offsetRatio?: number;
  /** Horizontal inset as a fraction of width (for pointy glyphs like "A"). */
  insetRatio?: number;
  /** Depth to pre-seed so the ledge already looks wintry (fraction of maxDepth). */
  seed?: number;
  /**
   * "bottom": the ledge sits on the bottom edge of the screen. Its pile is
   * painted on a canvas pinned there, so it stays put while mobile toolbars
   * slide during scroll.
   */
  anchor?: "bottom";
}

export interface Surface {
  el: HTMLElement;
  inset: number;
  maxDepth: number;
  offsetY: number;
  offsetRatio: number;
  insetRatio: number;
  seed: number;
  anchor?: "bottom";
  /** Snow height per bin, in px. */
  bins: Float32Array;
  /** Per-bin variation of the depth cap so piles don't look flat. */
  caps: Float32Array;
  /** Accumulated overflow waiting to drop off the edges. */
  spillL: number;
  spillR: number;
  visible: boolean;
  seeded: boolean;
  /** Pending shake: direction (-1 | 1) the pile gets flung, 0 for none. */
  shake: number;
  /** Seconds to wait before snow starts resettling after a shake. */
  regrowDelay: number;
  /** Seconds of accelerated resettling left. */
  regrow: number;
}

export const BIN = 3;

export const surfaces = new Set<Surface>();
const byEl = new WeakMap<HTMLElement, Surface>();

let io: IntersectionObserver | null = null;
function observer() {
  if (io || typeof IntersectionObserver === "undefined") return io;
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const s = byEl.get(e.target as HTMLElement);
        if (s) s.visible = e.isIntersecting;
      }
    },
    { rootMargin: "120px 0px 120px 0px" },
  );
  return io;
}

/** Resample the heightmap when the element's width changes. */
export const insetOf = (s: Surface, width: number) =>
  s.inset + s.insetRatio * width;

export function ensureBins(s: Surface, width: number) {
  const n = Math.max(1, Math.floor((width - insetOf(s, width) * 2) / BIN));
  if (s.bins.length === n) return;
  const old = s.bins;
  const next = new Float32Array(n);
  const caps = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (old.length > 1) {
      const t = (i / Math.max(1, n - 1)) * (old.length - 1);
      const a = Math.floor(t);
      const b = Math.min(old.length - 1, a + 1);
      next[i] = old[a] + (old[b] - old[a]) * (t - a);
    }
    caps[i] =
      s.maxDepth *
      (0.78 + 0.14 * Math.sin(i * 0.21 + n) + 0.08 * Math.sin(i * 0.67));
  }
  s.bins = next;
  s.caps = caps;
}

export function seedSurface(s: Surface) {
  if (s.seeded) return;
  s.seeded = true;
  const n = s.bins.length;
  const p1 = Math.random() * 10;
  const p2 = Math.random() * 10;
  for (let i = 0; i < n; i++) {
    const u = i / Math.max(1, n - 1);
    // taper towards the edges like a real drift
    const edge = Math.min(1, Math.min(u, 1 - u) * 7);
    const wobble =
      0.7 + 0.2 * Math.sin(u * 9 + p1) + 0.1 * Math.sin(u * 23 + p2);
    s.bins[i] = s.maxDepth * s.seed * wobble * Math.sqrt(edge);
  }
}

function register(el: HTMLElement, opts: SurfaceOptions) {
  const existing = byEl.get(el);
  if (existing) return existing;
  const s: Surface = {
    el,
    inset: opts.inset ?? 0,
    maxDepth: opts.maxDepth ?? 10,
    offsetY: opts.offsetY ?? 0,
    offsetRatio: opts.offsetRatio ?? 0,
    insetRatio: opts.insetRatio ?? 0,
    seed: opts.seed ?? 0.45,
    anchor: opts.anchor,
    bins: new Float32Array(0),
    caps: new Float32Array(0),
    spillL: 0,
    spillR: 0,
    visible: false,
    seeded: false,
    shake: 0,
    regrowDelay: 0,
    regrow: 0,
  };
  surfaces.add(s);
  byEl.set(el, s);
  observer()?.observe(el);
  return s;
}

function unregister(el: HTMLElement) {
  const s = byEl.get(el);
  if (!s) return;
  surfaces.delete(s);
  byEl.delete(el);
  io?.unobserve(el);
}

/**
 * Knock all the snow off a ledge: it flies off towards `dir` (-1 left,
 * 1 right) and falls, then fresh snow settles on the bare ledge.
 */
export function shakeSurface(el: HTMLElement | null, dir: number) {
  const s = el && byEl.get(el);
  if (s) s.shake = dir < 0 ? -1 : 1;
}

/**
 * Returns a ref callback that turns the element into a snow ledge.
 * Options are read once, on mount.
 */
export function useSnowSurface<T extends HTMLElement>(
  opts: SurfaceOptions = {},
) {
  const { inset, maxDepth, offsetY, seed, offsetRatio, insetRatio, anchor } = opts;
  return useCallback(
    (el: T | null) => {
      if (!el) return;
      register(el, { inset, maxDepth, offsetY, seed, offsetRatio, insetRatio, anchor });
      return () => unregister(el);
    },
    [inset, maxDepth, offsetY, seed, offsetRatio, insetRatio, anchor],
  );
}

/* ─── Seasonal + user toggle ─────────────────────────────────── */

/** Dec 1 – Jan 6. Preview either look with ?season=winter or ?season=normal. */
export function isSnowSeason(d = new Date()) {
  if (typeof window !== "undefined") {
    const forced = new URLSearchParams(window.location.search).get("season");
    if (forced === "winter") return true;
    if (forced === "normal") return false;
  }
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() <= 6);
}

const KEY = "snow-enabled";
const listeners = new Set<() => void>();
let enabled = (() => {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
})();

export function setSnowEnabled(v: boolean) {
  enabled = v;
  try {
    localStorage.setItem(KEY, v ? "1" : "0");
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l());
}

export function useSnowEnabled() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => enabled,
    () => enabled,
  );
}

/* ─── Kick counter (a tiny game) ─────────────────────────────── */

const KICK_KEY = "snow-kicked";
const kickListeners = new Set<() => void>();
let kicked = (() => {
  try {
    return Number(localStorage.getItem(KICK_KEY)) || 0;
  } catch {
    return 0;
  }
})();
let kickTimer = 0;

/** Called by the engine for every clump the pointer knocks loose. */
export function addKicked(n: number) {
  kicked += n;
  if (kickTimer) return;
  // batch UI + storage updates
  kickTimer = window.setTimeout(() => {
    kickTimer = 0;
    try {
      localStorage.setItem(KICK_KEY, String(kicked));
    } catch {
      /* storage unavailable */
    }
    kickListeners.forEach((l) => l());
  }, 120);
}

export function useKicked() {
  return useSyncExternalStore(
    (cb) => {
      kickListeners.add(cb);
      return () => kickListeners.delete(cb);
    },
    () => kicked,
    () => kicked,
  );
}
