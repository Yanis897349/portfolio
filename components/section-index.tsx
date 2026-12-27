"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { PaperPlane } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { sections, type Locale } from "@/lib/content";
import { paths } from "@/lib/site";

// The SVG uses one 40-unit row per link. Measure the curved sections once so
// the ink and plane share the same distance, even around the two bends.
const step = 40;
const stopsX = sections.map(section => "inset" in section ? 26 : 10);
const route = stopsX.map((x, index) => {
  const y = step * index + step / 2;
  const middle = y - step / 2;
  return index ? `C${stopsX[index - 1]} ${middle} ${x} ${middle} ${x} ${y}` : `M${x} ${y}`;
});

function routeDistances() {
  const ruler = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const distances = route.map((_, index) => {
    ruler.setAttribute("d", route.slice(0, index + 1).join(""));
    return ruler.getTotalLength();
  });
  const total = distances.at(-1)!;
  return distances.map(distance => distance / total);
}

function ReadingRail({ current }: { current: number }) {
  const d = route.join("");
  return (
    <svg className="reading-rail" viewBox={`0 0 ${step} ${step * sections.length}`} aria-hidden="true">
      <path className="rail-track" d={d} />
      <path className="rail-ink" pathLength="1" d={d} />
      {stopsX.map((x, index) => (
        <circle
          key={sections[index].id}
          className="rail-stop"
          cx={x}
          cy={step * (index + .5)}
          r="3.25"
          data-reached={current >= index || undefined}
        />
      ))}
      <g className="route-marker" style={{ offsetPath: `path("${d}")` }}>
        <circle r="11" fill="var(--paper)" />
        <g className="plane-heading">
          <g transform="translate(-10 -10)"><PaperPlane /></g>
        </g>
      </g>
    </svg>
  );
}

export function PageControls({ locale }: { locale: Locale }) {
  const [current, setCurrent] = useState(0);
  const controls = useRef<HTMLDivElement>(null);
  const mobileIndex = useRef<HTMLDetailsElement>(null);
  const title = locale === "en" ? "On this page" : "Sur cette page";
  const fragment = current === 0 ? "" : `#${sections[current].id}`;
  const menuLabel = locale === "en" ? "Index" : "Sommaire";

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id)!);
    const rail = controls.current!;
    const distances = routeDistances();
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let stops: number[] = [];
    let clippedHeading: number | undefined;
    let position = 0;

    // Let a new language or deep link land immediately at its initial fragment.
    function enableSmoothScroll() {
      document.documentElement.dataset.scrollBehavior = "smooth";
    }
    if (document.readyState === "complete") enableSmoothScroll();
    else window.addEventListener("pageshow", enableSmoothScroll);

    function update() {
      const y = Math.max(0, window.scrollY);
      const index = Math.max(0, stops.findLastIndex(stop => stop <= y));
      const next = stops[index + 1];
      const fraction = next === undefined ? 0 : (y - stops[index]) / (next - stops[index]);
      // Leave the plane parked while reading, then land as the next heading comes into view.
      const progress = Math.max(0, Math.min(1, (fraction - .4) / .4));
      const active = progress === 1 ? index + 1 : index;
      setCurrent(active);

      let distance = distances[active];
      if (motion.matches && progress > 0 && progress < 1) {
        distance += progress * (distances[index + 1] - distance);
      }
      if (position === distance) return;
      rail.dataset.direction = distance < position ? "up" : "down";
      rail.style.setProperty("--distance", String(distance));
      position = distance;
    }

    function distribute(from: number, through: number, end: number) {
      const room = end - stops[from];
      for (let i = from + 1; i <= through; i++) {
        stops[i] = stops[from] + room * (i - from) / (through - from);
      }
    }

    function measure() {
      const end = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const margin = parseFloat(getComputedStyle(targets[0]).scrollMarginTop);
      const anchors = targets.map((target, i) =>
        i === 0 ? 0 : Math.round(target.getBoundingClientRect().top + window.scrollY - margin));

      // Only share the remaining scroll distance between headings that can't reach
      // the top. Never move a reachable stop away from its native link destination.
      const reachable = Math.max(0, anchors.findLastIndex(top => top < end - 1));
      const requested = targets.findIndex(target => target.id === location.hash.slice(1));
      // If a reply expands below the linked heading, keep its landing point.
      // The extra scroll distance now leads forward to Contact.
      if (clippedHeading !== undefined && clippedHeading === anchors[requested] && end > stops[requested]) {
        distribute(requested, targets.length - 1, end);
        return;
      }
      clippedHeading = requested > reachable ? anchors[requested] : undefined;
      if (end === 0) {
        stops = anchors.slice(0, Math.max(0, requested) + 1).fill(0);
        return;
      }
      const last = requested > reachable ? requested : targets.length - 1;
      stops = anchors.slice(0, last + 1);
      distribute(reachable, last, end);
    }

    function navigate() {
      clippedHeading = undefined;
      measure();
      update();
    }

    // Revealing an answer changes the page height below the reader. Recalculate
    // the route now, but leave the indicator alone until they actually navigate.
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", navigate);
    window.addEventListener("hashchange", navigate);
    motion.addEventListener("change", update);
    navigate();
    return () => {
      window.removeEventListener("pageshow", enableSmoothScroll);
      delete document.documentElement.dataset.scrollBehavior;
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", navigate);
      window.removeEventListener("hashchange", navigate);
      motion.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const menu = mobileIndex.current;
    if (!menu) return;
    // The native toggle event can arrive after a quick Tab during the exit animation.
    const items = menu.querySelector<HTMLElement>(".index-panel")!;
    const syncLinks = () => { items.inert = !menu.open; };
    const observer = new MutationObserver(syncLinks);
    observer.observe(menu, { attributes: true, attributeFilter: ["open"] });
    syncLinks();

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
      observer.disconnect();
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const items = (
    <div className="index-route">
      <ReadingRail current={current} />
      <ul>
        {sections.map((section, index) => (
          <li key={section.id} data-inset={"inset" in section || undefined}>
            <a
              href={`#${section.id}`}
              aria-current={current === index ? "location" : undefined}
              onClick={() => mobileIndex.current?.removeAttribute("open")}
            >
              {section[locale]}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="page-controls" ref={controls}>
      <nav aria-label={title} className="mobile-navigation">
        <details className="mobile-index" ref={mobileIndex}>
          <summary>
            <span className="menu-icon" aria-hidden="true" />
            <span key={current}>{current === 0 ? menuLabel : sections[current][locale]}</span>
          </summary>
          <div className="index-panel">{items}</div>
        </details>
      </nav>
      <nav aria-label={locale === "en" ? "Language" : "Langue"} className="languages">
        {(["en", "fr"] as const).map(language => (
          <Link
            key={language}
            href={paths[language] + fragment}
            hrefLang={language}
            lang={language}
            title={language === "en" ? "English" : "Français"}
            aria-current={locale === language ? "page" : undefined}
          >
            {language.toUpperCase()}
          </Link>
        ))}
      </nav>
      <ThemeToggle locale={locale} />
      <nav aria-label={title} className="desktop-index">{items}</nav>
    </div>
  );
}
