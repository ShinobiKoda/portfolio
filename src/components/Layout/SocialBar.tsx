import { motion, useReducedMotion } from "motion/react";
import { socials } from "@/data/site";

const EASE = [0.16, 1, 0.3, 1] as const;

const SocialBar = () => {
  const reduced = useReducedMotion();

  return (
    <aside
      aria-label="Social profiles"
      className="fixed top-0 left-3 z-40 hidden flex-col items-center xl:flex 2xl:left-6"
    >
      <motion.div
        aria-hidden
        className="h-32 w-px origin-top bg-gradient-to-b from-line-strong via-line-strong to-accent/60 2xl:h-40"
        initial={reduced ? { scaleY: 1 } : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={
          reduced ? { duration: 0 } : { delay: 0.2, duration: 0.75, ease: EASE }
        }
      />

      <motion.span
        aria-hidden
        className="my-2.5 size-1 rounded-full bg-accent"
        initial={reduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={
          reduced ? { duration: 0 } : { delay: 0.6, duration: 0.35, ease: EASE }
        }
      />

      <ul className="flex flex-col items-center gap-2.5">
        {socials.map((s, i) => {
          const Icon = s.icon;
          const shortLabel = s.label.split(" ")[0];

          return (
            <motion.li
              key={s.href}
              initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { delay: 0.55 + i * 0.08, duration: 0.5, ease: EASE }
              }
            >
              <motion.a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                whileHover={reduced ? undefined : { y: -2, scale: 1.1 }}
                whileTap={reduced ? undefined : { scale: 0.92 }}
                transition={{ type: "spring", stiffness: 450, damping: 24 }}
                className="group relative grid size-10 place-items-center rounded-full border border-transparent text-muted transition-colors duration-200 hover:border-line-strong hover:bg-ink-2/80 hover:text-accent hover:backdrop-blur-sm 2xl:size-11"
              >
                <Icon size={22} />
                <span className="pointer-events-none absolute left-full ml-2.5 whitespace-nowrap rounded-full border border-line-strong bg-ink-2/95 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.12em] uppercase text-fg opacity-0 -translate-x-1.5 backdrop-blur-sm transition-all duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100">
                  {shortLabel}
                </span>
              </motion.a>
            </motion.li>
          );
        })}
      </ul>
    </aside>
  );
};

export default SocialBar;

