import { useEffect, useState } from "react";
import { FiArrowUpRight, FiGithub } from "react-icons/fi";
import { ArcGallery, type ArcItem } from "@/components/ui/arc-gallery";
import { projects } from "@/services/FetchProjects";

const PROJECT_LIST = projects.personal_projects;

const ARC_ITEMS: ArcItem[] = PROJECT_LIST.map((project) => ({
  image: project.image,
  title: project.name,
  caption: project.description,
  href: project.live || project.code,
}));

const Projects = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);

  const active = PROJECT_LIST[activeIndex] ?? PROJECT_LIST[0];

  return (
    <main className="-mt-20 relative h-svh w-full overflow-hidden bg-slate-950 text-slate-100">
      {/* Subtle cyan atmospheric wash tying Projects to the Lamp hero world */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_60%_38%_at_50%_0%,rgba(34,211,238,0.13),transparent_70%)]"
      />

      <ArcGallery
        items={ARC_ITEMS}
        curve={1}
        split={1}
        parallax={1}
        accent="#f8fafc"
        ink="rgba(148,163,184,0.84)"
        titleWeight={600}
        captionWeight={400}
        onActiveChange={setActiveIndex}
        cursor={
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-xs font-semibold tracking-wide text-slate-950 shadow-[0_14px_34px_-10px_rgba(34,211,238,0.55)]">
            Visit
          </span>
        }
      >
        {/* Top heading anchored safely below the fixed 80px navbar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto max-w-6xl px-5 pt-24 md:px-8">
          <div className="animate-hero-role flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="text-[clamp(1.75rem,3.4vw,2.6rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-white">
              Selected Work.{" "}
              <span className="font-normal text-slate-400 pointer-coarse:hidden">
                Scroll or drag.
              </span>
              <span className="hidden font-normal text-slate-400 pointer-coarse:inline">
                Swipe to browse.
              </span>
            </h1>

            <span className="text-xs font-medium tracking-[0.14em] text-slate-400 tabular-nums">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(PROJECT_LIST.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      </ArcGallery>

      {/* Quiet bottom dock for active project stack and direct links */}
      {active && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 px-5 pb-6 md:px-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-slate-800/70 pt-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {active.stack.map((tech) => (
                <span
                  key={tech}
                  className="text-xs font-medium text-slate-400"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="pointer-events-auto flex items-center gap-2.5">
              {active.code && (
                <a
                  href={active.code}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/70 px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-sm transition-[transform,border-color,color] duration-150 ease-out hover:border-cyan-400/50 hover:text-white active:scale-[0.97]"
                >
                  <FiGithub size={14} />
                  <span>Source</span>
                </a>
              )}
              {active.live && (
                <a
                  href={active.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-slate-950 transition-[transform,background-color] duration-150 ease-out hover:bg-cyan-50 active:scale-[0.97]"
                >
                  <span>Visit Live</span>
                  <FiArrowUpRight size={14} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Projects;
