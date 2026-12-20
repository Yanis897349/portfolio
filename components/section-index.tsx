"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/icons";
import { sections, type Locale } from "@/lib/content";

export function SectionIndex({ locale }: { locale: Locale }) {
  const [current, setCurrent] = useState<string>("about");
  const mobileIndex = useRef<HTMLDetailsElement>(null);
  const title = locale === "en" ? "On this page" : "Sur cette page";

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id)!);

    function update() {
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const hash = location.hash.slice(1);
      const anchored = targets.find((target) => target.id === hash);
      if (bottom && anchored && anchored.getBoundingClientRect().top >= 0) {
        setCurrent(anchored.id);
        return;
      }
      const active = targets.filter((target) => target.getBoundingClientRect().top <= window.innerHeight * 0.24);
      setCurrent(bottom ? "contact" : active.at(-1)?.id ?? "about");
    }

    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", update);
    };
  }, []);

  useEffect(() => {
    const menu = mobileIndex.current;
    if (!menu) return;
    function closeOutside(event: Event) {
      if (!menu?.contains(event.target as Node)) menu?.removeAttribute("open");
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && menu?.open) {
        menu.open = false;
        menu.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const items = (
    <ul>
      {sections.map((section) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            aria-current={current === section.id ? "location" : undefined}
            onClick={() => mobileIndex.current?.removeAttribute("open")}
          >
            {section[locale]}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <nav aria-label={title} className="section-index">
      <div className="desktop-index">
        <p>{title}</p>
        {items}
      </div>
      <details className="mobile-index" ref={mobileIndex}>
        <summary><Icon name="menu" size={17} /> {locale === "en" ? "Index" : "Sommaire"}</summary>
        {items}
      </details>
    </nav>
  );
}
