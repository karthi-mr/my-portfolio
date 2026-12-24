import type { MouseEvent, ReactElement } from "react";
import { flushSync } from "react-dom";
import { Monitor, Moon, Sun } from "lucide-react";
import { type ThemePreference, useTheme } from "../utils/useTheme.ts";

const NEXT: Record<ThemePreference, ThemePreference> = {
  system: "light",
  light: "dark",
  dark: "system",
};

const LABEL: Record<ThemePreference, string> = {
  system: "System theme",
  light: "Light theme",
  dark: "Dark theme",
};

const matches = (query: string): boolean => window.matchMedia(query).matches;

function ThemeToggle(): ReactElement {
  const [preference, setPreference] = useTheme();
  const Icon = preference === "light" ? Sun : preference === "dark" ? Moon : Monitor;

  function handleClick(event: MouseEvent<HTMLButtonElement>): void {
    const next: ThemePreference = NEXT[preference];
    const root: HTMLElement = document.documentElement;
    const willBeDark: boolean = next === "dark" || (next === "system" && matches("(prefers-color-scheme: dark)"));
    const looksTheSame: boolean = willBeDark === root.classList.contains("dark");

    if (looksTheSame || !("startViewTransition" in document) || matches("(prefers-reduced-motion: reduce)")) {
      setPreference(next);
      return;
    }

    // the new theme spreads out from the button (see .theme-wipe in index.css)
    const button: DOMRect = event.currentTarget.getBoundingClientRect();
    root.style.setProperty("--wipe-x", `${button.left + button.width / 2}px`);
    root.style.setProperty("--wipe-y", `${button.top + button.height / 2}px`);
    root.classList.add("theme-wipe");
    const transition = document.startViewTransition(() => flushSync(() => setPreference(next)));
    transition.ready.catch(() => {}); // skipped, e.g. by another click: the theme still changes
    transition.finished.finally(() => root.classList.remove("theme-wipe"));
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="icon-btn"
      aria-label={`${LABEL[preference]} (click to switch to ${LABEL[NEXT[preference]].toLowerCase()})`}
      title={LABEL[preference]}
    >
      <Icon size={18} />
    </button>
  );
}

export default ThemeToggle;
