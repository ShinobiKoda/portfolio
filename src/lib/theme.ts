import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const KEY = "theme";
const listeners = new Set<() => void>();

const read = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

export function setTheme(next: Theme) {
  const root = document.documentElement;
  root.classList.add("theme-anim");
  root.classList.toggle("dark", next === "dark");
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* storage unavailable */
  }
  window.setTimeout(() => root.classList.remove("theme-anim"), 400);
  listeners.forEach((l) => l());
}

export function useTheme() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "dark" as Theme,
  );
}
