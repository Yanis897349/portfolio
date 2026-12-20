"use client";

import { Icon } from "@/components/icons";
import type { Locale } from "@/lib/content";

function toggleTheme() {
  const root = document.documentElement;
  const dark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
  const next = dark ? "light" : "dark";

  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // The selected theme still applies when storage is disabled.
  }
}

export function ThemeToggle({ locale }: { locale: Locale }) {
  return (
    <button className="theme-toggle" type="button" onClick={toggleTheme}>
      <span className="when-light">
        <Icon name="moon" size={18} />
        <span className="sr-only">{locale === "en" ? "Dark mode" : "Mode sombre"}</span>
      </span>
      <span className="when-dark">
        <Icon name="sun" size={18} />
        <span className="sr-only">{locale === "en" ? "Light mode" : "Mode clair"}</span>
      </span>
    </button>
  );
}
