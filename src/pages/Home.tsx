import { Link } from "react-router-dom";
import { LampContainer } from "@/components/ui/lamp";

const Home = () => {
  return (
    <LampContainer className="-mt-20 min-h-screen rounded-none">
      <div className="flex flex-col items-center text-center">
        {/* Masked pure-CSS compositor rise */}
        <div className="overflow-hidden pb-2">
          <h1 className="animate-hero-rise bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-[clamp(3.25rem,10vw,9.25rem)] font-bold uppercase leading-[0.94] tracking-[-0.035em] text-transparent select-none will-change-transform">
            Adebiyi Praise
          </h1>
        </div>

        {/* Role title with subtle expanding hairlines */}
        <div className="animate-hero-role mt-4 flex items-center gap-4 will-change-transform">
          <span
            aria-hidden
            className="animate-hero-line hidden sm:block h-px w-10 origin-right bg-gradient-to-r from-transparent to-cyan-400/60"
          />
          <p className="text-[clamp(1rem,1.9vw,1.35rem)] font-medium tracking-[0.2em] text-cyan-100/80">
            Full Stack Developer
          </p>
          <span
            aria-hidden
            className="animate-hero-line hidden sm:block h-px w-10 origin-left bg-gradient-to-l from-transparent to-cyan-400/60"
          />
        </div>

        {/* Quiet 1-line positioning copy */}
        <p className="animate-hero-copy mt-5 max-w-md text-sm sm:text-base font-normal leading-relaxed text-slate-400 will-change-transform">
          Engineering fast, accessible, production-ready web products with
          Next.js, TypeScript, and modern backend systems.
        </p>

        {/* Tactile, restrained CTAs */}
        <div className="animate-hero-cta mt-9 flex flex-wrap items-center justify-center gap-3.5 will-change-transform">
          <Link
            to="/projects"
            className="inline-flex items-center justify-center rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.18)] transition-[transform,background-color,box-shadow] duration-150 ease-out hover:bg-cyan-50 hover:shadow-[0_0_32px_rgba(34,211,238,0.3)] active:scale-[0.97]"
          >
            View Projects
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/40 px-6 py-2.5 text-sm font-medium text-slate-200 backdrop-blur-sm transition-[transform,border-color,color,background-color] duration-150 ease-out hover:border-cyan-400/50 hover:bg-slate-900/80 hover:text-white active:scale-[0.97]"
          >
            Get in Touch
          </Link>
        </div>
      </div>
    </LampContainer>
  );
};

export default Home;
