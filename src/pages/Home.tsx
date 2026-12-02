import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { Column, Ledge, MetaBar } from "@/components/ui/primitives";
import ProximityName from "@/components/fun/ProximityName";
import ScrambleWord from "@/components/fun/ScrambleWord";
import { isSnowSeason, useKicked, useSnowEnabled } from "@/components/snow/snowStore";
import { RESUME_URL, socials } from "@/data/site";

const link =
  "group inline-flex items-center gap-1 font-mono text-[13px] lowercase text-muted transition-colors duration-200 hover:text-fg";

const WORDS = ["fast", "accessible", "delightful", "reliable", "fun"];

function SnowHint() {
  const kicked = useKicked();
  const on = useSnowEnabled() && isSnowSeason();
  if (!on || kicked > 0) return null;
  return (
    <p className="mt-6 font-mono text-[11px] text-faint">
      <span className="pointer-coarse:hidden">psst — sweep your cursor across the snowy line ↑</span>
      <span className="hidden pointer-coarse:inline">psst — tap the snowy line ↑</span>
    </p>
  );
}

const Home = () => (
  <Column className="flex h-[calc(100svh-4rem)] flex-col">
    <div className="flex flex-1 flex-col justify-center pb-10">
      <p
        className="animate-rise flex items-center gap-2 font-mono text-xs text-muted"
        style={{ animationDelay: "0.04s" }}
      >
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />
          <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
        </span>
        available for remote work
      </p>

      <h1
        className="animate-rise mt-6 text-[clamp(2.6rem,7vw,4.25rem)] leading-[1.02] tracking-[-0.04em] text-fg"
        style={{ animationDelay: "0.1s" }}
      >
        <ProximityName text="Praise Adebiyi" />
      </h1>

      <p
        className="animate-rise mt-5 max-w-xl text-lg leading-relaxed text-muted md:text-xl"
        style={{ animationDelay: "0.18s" }}
      >
        Full-stack developer building web products with{" "}
        <span className="text-fg">Next.js</span>,{" "}
        <span className="text-fg">TypeScript</span> and{" "}
        <span className="text-fg">Supabase</span> — and making them{" "}
        <ScrambleWord words={WORDS} className="font-mono text-[0.92em] text-accent" />.
      </p>

      <div className="animate-rise mt-12" style={{ animationDelay: "0.26s" }}>
        <Ledge />
        <nav className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link to="/projects" className={link}>
            <span className="text-fg">projects</span>
            <span className="text-accent transition-transform duration-200 group-hover:translate-x-0.5">
              →
            </span>
          </Link>
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className={link}>
            résumé
            <FiArrowUpRight size={12} />
          </a>
          {socials.map((s) => (
            <a
              key={s.href}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              {s.label.split(" ")[0]}
              <FiArrowUpRight size={12} />
            </a>
          ))}
        </nav>
        <SnowHint />
      </div>
    </div>

    <MetaBar className="animate-rise pb-8" />
  </Column>
);

export default Home;
