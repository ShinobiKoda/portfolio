import { FaGithub, FaLinkedin, FaDiscord, FaTelegram } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { IoMdMail } from "react-icons/io";

/** Served live from Google Docs by api/resume.ts. */
export const RESUME_URL = "/resume.pdf";
export const EMAIL = "sirp2804@gmail.com";

export const socials = [
  { label: "GitHub", href: "https://github.com/ShinobiKoda", icon: FaGithub },
  { label: "X (Twitter)", href: "https://x.com/sirp_xo", icon: FaXTwitter },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/praise-adebiyi-b8bb72287/",
    icon: FaLinkedin,
  },
];

export const channels = [
  { label: "Email", value: EMAIL, icon: IoMdMail, href: `mailto:${EMAIL}` },
  { label: "Discord", value: "sirp_57021", icon: FaDiscord },
  { label: "Telegram", value: "@sirp_dev", icon: FaTelegram, href: "https://t.me/sirp_dev" },
];

export const stack = [
  { group: "Frontend", items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"] },
  { group: "Backend", items: ["Node.js", "Express", "Laravel", "Supabase", "PostgreSQL"] },
  { group: "Craft", items: ["Figma", "Accessibility", "Performance", "Stripe", "Vercel"] },
];
