import { useEffect, useState } from "react";

const GLYPHS = "abcdefghijklmnopqrstuvwxyz*#%&/";

/** Cycles through words, "decoding" each one letter by letter. */
export default function ScrambleWord({
  words,
  interval = 2800,
  className,
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [text, setText] = useState(words[0]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let idx = 0;
    let frame = 0;
    let timer = 0;

    const run = () => {
      const from = words[idx];
      idx = (idx + 1) % words.length;
      const to = words[idx];
      const len = Math.max(from.length, to.length);
      let step = 0;
      const total = len * 2 + 6;
      const tick = () => {
        step++;
        let out = "";
        for (let i = 0; i < len; i++) {
          const settle = i * 2 + 6;
          if (step >= settle) out += to[i] ?? "";
          else if (step > i) out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
          else out += from[i] ?? "";
        }
        setText(out);
        if (step < total) frame = window.setTimeout(tick, 35);
        else timer = window.setTimeout(run, interval);
      };
      tick();
    };

    timer = window.setTimeout(run, interval);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(frame);
    };
  }, [words, interval]);

  return (
    <span className={className} aria-live="off">
      {text}
    </span>
  );
}
