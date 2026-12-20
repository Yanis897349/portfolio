"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { Icon } from "@/components/icons";
import { ProjectScene } from "@/components/project-scenes";
import { links, type Locale, type Project } from "@/lib/content";

interface ProjectShowcaseProps {
  projects: readonly Project[];
  locale?: Locale;
}

interface Preview {
  project: Project;
  anchor: HTMLAnchorElement;
  source: "pointer" | "focus";
}

export function ProjectShowcase({ projects, locale = "en" }: ProjectShowcaseProps) {
  const [active, setActive] = useState<Preview | null>(null);
  const preview = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!active) return;
    const { anchor } = active;

    function reposition(event?: Event) {
      const rect = anchor.getBoundingClientRect();
      if (event && (rect.bottom <= 0 || rect.top >= window.innerHeight)) {
        // A different link may already have received focus or pointer input this frame.
        setActive((current) => current === active ? null : current);
        return;
      }
      preview.current?.style.setProperty("--row-center", `${rect.top + rect.height / 2}px`);
    }

    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
    }

    reposition();
    window.addEventListener("keydown", dismiss);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, { passive: true });
    return () => {
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition);
    };
  }, [active]);

  function clear(project: Project, source: Preview["source"]) {
    setActive((current) => current?.project === project && current.source === source ? null : current);
  }

  return (
    <section id="projects" aria-labelledby="projects-title">
      <div className="section-heading">
        <h2 id="projects-title">{locale === "en" ? "Selected projects" : "Projets choisis"}</h2>
        <a className="text-link" href={links.repositories} target="_blank" rel="noreferrer">
          {locale === "en" ? "All repositories" : "Tous les dépôts"} <Icon name="arrow" size={14} />
        </a>
      </div>
      <ul className="project-list">
        <li className="project-row">
          <span className="row-title">Vueling Hackathon</span>
          <span className="period">2025 – 2026</span>
          <p className="row-description">
            {locale === "en"
              ? "On-device AI translation between cabin crew and passengers in real time."
              : "Traduction par IA en temps réel entre le personnel de bord et les passagers, directement sur l’appareil."}
          </p>
        </li>
        {projects.map((project) => (
          <li key={project.name}>
            <a
              className="project-link project-row"
              href={project.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${project.name}: ${project.description[locale]} ${project.language}. ${locale === "en" ? "Open GitHub repository in a new tab." : "Ouvrir le dépôt GitHub dans un nouvel onglet."}`}
              data-project={project.name}
              data-active={active?.project === project}
              onPointerEnter={({ pointerType, currentTarget }) => {
                if (pointerType !== "touch") {
                  setActive({ project, anchor: currentTarget, source: "pointer" });
                }
              }}
              onPointerLeave={() => clear(project, "pointer")}
              onFocus={({ currentTarget }) => setActive({ project, anchor: currentTarget, source: "focus" })}
              onBlur={() => clear(project, "focus")}
            >
              <span className="row-title">
                {project.name}<span className="project-arrow"><Icon name="arrow" size={15} /></span>
              </span>
              <span className="project-language">{project.language}</span>
              <span className="row-description">{project.description[locale]}</span>
            </a>
          </li>
        ))}
      </ul>
      {active && (
        <div ref={preview} aria-hidden="true" className="floating-preview" data-testid="project-preview">
          <div className="preview-topline">
            <span>{active.project.name}</span>
            <span>{active.project.language}</span>
          </div>
          <ProjectScene kind={active.project.previewKind} locale={locale} />
        </div>
      )}
    </section>
  );
}
