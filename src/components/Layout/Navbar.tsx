import { NavLink, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { BsSnow2 } from "react-icons/bs";
import { FiMoon, FiSun } from "react-icons/fi";
import Logo from "../Logo";
import { cn } from "@/lib/utils";
import { setTheme, useTheme } from "@/lib/theme";
import {
  isSnowSeason,
  setSnowEnabled,
  useSnowEnabled,
} from "../snow/snowStore";

const links = [
  { label: "projects", to: "/projects" },
  { label: "contact", to: "/contact" },
];

const iconBtn =
  "grid size-8 place-items-center rounded-full transition-colors duration-200 cursor-pointer hover:text-fg";

function SnowToggle() {
  const on = useSnowEnabled();
  if (!isSnowSeason()) return null;
  return (
    <button
      type="button"
      onClick={() => setSnowEnabled(!on)}
      aria-pressed={on}
      aria-label={on ? "Turn snow off" : "Turn snow on"}
      title={on ? "Turn snow off" : "Let it snow"}
      className={cn(iconBtn, on ? "text-frost" : "text-muted")}
    >
      <BsSnow2 size={14} />
    </button>
  );
}

function ThemeToggle() {
  const theme = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className={cn(iconBtn, "text-muted")}
    >
      {dark ? <FiSun size={16} /> : <FiMoon size={15} />}
    </button>
  );
}

function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return scrolled;
}

const Navbar = () => {
  const scrolled = useScrolled();
  return (
  <header
    className={cn(
      "fixed inset-x-0 top-0 z-40 transition-[background-color,backdrop-filter] duration-300",
      scrolled ? "bg-ink/75 backdrop-blur-md" : "bg-transparent",
    )}
  >
    <nav className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
      <Link to="/" className="group flex items-center gap-2" aria-label="Home">
        <Logo className="size-9" />
        <span className="font-mono text-sm text-fg">sir-p</span>
      </Link>

      <div className="flex items-center gap-4 sm:gap-6">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              cn(
                "font-mono text-[13px] transition-colors duration-200",
                isActive ? "text-fg" : "text-muted hover:text-fg",
              )
            }
          >
            {l.label}
          </NavLink>
        ))}
        <div className="flex items-center gap-1">
          <SnowToggle />
          <ThemeToggle />
        </div>
      </div>
    </nav>
  </header>
  );
};

export default Navbar;
