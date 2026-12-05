import type { IconType } from "react-icons";
import {
  SiCss3,
  SiFigma,
  SiFramer,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiReact,
  SiStripe,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiVite,
} from "react-icons/si";

export interface Tech {
  label: string;
  Icon?: IconType;
  /** Brand colour; omitted for black logos, which take the text colour. */
  color?: string;
}

const T = {
  next: { label: "next.js", Icon: SiNextdotjs },
  react: { label: "react", Icon: SiReact, color: "#61DAFB" },
  reactNative: { label: "react native", Icon: SiReact, color: "#61DAFB" },
  vite: { label: "vite", Icon: SiVite, color: "#646CFF" },
  typescript: { label: "typescript", Icon: SiTypescript, color: "#3178C6" },
  javascript: { label: "javascript", Icon: SiJavascript, color: "#F7DF1E" },
  tailwind: { label: "tailwind", Icon: SiTailwindcss, color: "#06B6D4" },
  motion: { label: "motion", Icon: SiFramer },
  supabase: { label: "supabase", Icon: SiSupabase, color: "#3ECF8E" },
  stripe: { label: "stripe", Icon: SiStripe, color: "#635BFF" },
  figma: { label: "figma", Icon: SiFigma, color: "#F24E1E" },
  html: { label: "html", Icon: SiHtml5, color: "#E34F26" },
  css: { label: "css", Icon: SiCss3, color: "#1572B6" },
} satisfies Record<string, Tech>;

/** Stack names as written in projects.json → the tools they stand for. */
const BY_NAME: Record<string, Tech[]> = {
  nextjs: [T.next],
  react: [T.react],
  "react+vite": [T.react, T.vite],
  "react native": [T.reactNative],
  vite: [T.vite],
  typescript: [T.typescript],
  javascript: [T.javascript],
  tailwindcss: [T.tailwind],
  "framer-motion": [T.motion],
  supabase: [T.supabase],
  stripe: [T.stripe],
  figma: [T.figma],
  html: [T.html],
  css: [T.css],
};

/** Resolve a project's stack to icon entries, de-duplicated, in order. */
export function techStack(stack: string[]): Tech[] {
  const out: Tech[] = [];
  const seen = new Set<string>();
  for (const name of stack) {
    const key = name.trim().toLowerCase();
    for (const t of BY_NAME[key] ?? [{ label: key }]) {
      if (seen.has(t.label)) continue;
      seen.add(t.label);
      out.push(t);
    }
  }
  return out;
}
