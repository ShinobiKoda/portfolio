import { useEffect, useRef } from "react";

const MIN = 500;
const MAX = 900;
const RADIUS = 180;

/**
 * Text whose letters swell in weight as the cursor gets near
 * (uses Geist's variable weight axis). On touch it plays one soft wave.
 */
export default function ProximityName({ text }: { text: string }) {
  const wrap = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = [...el.querySelectorAll<HTMLSpanElement>("[data-l]")];
    const current = letters.map(() => MIN);
    let px = -1e4;
    let py = -1e4;
    let raf = 0;
    let wave = -1;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      px = e.clientX;
      py = e.clientY;
    };
    const onLeave = () => {
      px = py = -1e4;
    };

    // touch screens: a single weight wave rolls through on load
    if (window.matchMedia("(hover: none)").matches) wave = performance.now() + 500;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      for (let i = 0; i < letters.length; i++) {
        const r = letters[i].getBoundingClientRect();
        let target = MIN;
        if (wave > 0) {
          const t = (now - wave) / 1000 - i * 0.06;
          if (t > 0 && t < 0.7) target = MIN + (MAX - MIN) * Math.sin((t / 0.7) * Math.PI);
        } else {
          const d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py);
          const f = Math.max(0, 1 - d / RADIUS);
          target = MIN + (MAX - MIN) * f * f * (3 - 2 * f);
        }
        const next = current[i] + (target - current[i]) * 0.18;
        if (Math.abs(next - current[i]) > 0.5) {
          current[i] = next;
          letters[i].style.fontWeight = String(Math.round(next));
        }
      }
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <span ref={wrap} aria-label={text} className="inline-block">
      {[...text].map((ch, i) =>
        ch === " " ? (
          <span key={i}> </span>
        ) : (
          <span key={i} data-l aria-hidden style={{ fontWeight: MIN }}>
            {ch}
          </span>
        ),
      )}
    </span>
  );
}
