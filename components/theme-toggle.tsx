"use client";

import type { Locale } from "@/lib/content";

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";

  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // The selected theme still applies when storage is disabled.
  }
}

export function ThemeToggle({ locale }: { locale: Locale }) {
  return (
    <button
      className="theme-toggle"
      type="button"
      title={locale === "en" ? "Switch theme" : "Changer de thème"}
      onClick={toggleTheme}
    >
      <span className="sr-only when-light">{locale === "en" ? "Dark mode" : "Mode sombre"}</span>
      <span className="sr-only when-dark">{locale === "en" ? "Light mode" : "Mode clair"}</span>
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <path d="M10 1.75a8.25 8.25 0 0 0 0 16.5Z" fill="currentColor" />
      </svg>
    </button>
  );
}
