"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { Icon } from "@/components/icons";
import { InteractiveList } from "@/components/interactive-list";
import { ProjectScene } from "@/components/project-scenes";
import { links, type Locale, type Project } from "@/lib/content";

interface ProjectShowcaseProps {
  projects: readonly Project[];
  locale?: Locale;
}

interface Preview {
  project: Project;
  anchor: HTMLLIElement;
  source: "pointer" | "focus" | null;
}

const views = [
  { id: "list", en: "List view", fr: "Vue en liste" },
  { id: "gallery", en: "Gallery view", fr: "Vue en galerie" },
] as const;

interface ProjectRowProps {
  project: Project;
  locale: Locale;
  gallery: boolean;
  active: boolean;
  openGallery: () => void;
}

function ProjectRow({ project, locale, gallery, active, openGallery }: ProjectRowProps) {
  const row = {
    "data-project": project.name,
    "data-row": !gallery || undefined,
    "data-active": active,
  };
  const content = (
    <>
      {gallery && <ProjectScene kind={project.previewKind} locale={locale} />}
      <span className="row-title">{project.name}</span>
      <span className="project-technology">
        {project.previewKind === "vueling" && (
          <span className="sr-only">{locale === "en" ? "Example stack " : "Exemple de technologies "}</span>
        )}
        {project.technology}
      </span>
      <span className="row-description">{project.description[locale]}</span>
    </>
  );

  if (project.url) {
    const action = locale === "en" ? "Open GitHub repository in a new tab." : "Ouvrir le dépôt GitHub dans un nouvel onglet.";
    return (
      <a
        {...row}
        className="project-link project-row"
        href={project.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`${project.name}: ${project.description[locale]} ${project.technology}. ${action}`}
      >
        {content}
        <span className="project-arrow"><Icon name="arrow" /></span>
      </a>
    );
  }

  return (
    <div {...row} className="project-row">
      {content}
      {!gallery && (
        <button
          type="button"
          className="open-gallery"
          aria-label={locale === "en" ? `View ${project.name} in gallery` : `Voir ${project.name} en galerie`}
          aria-controls="project-list"
          onClick={openGallery}
        >
          <Icon name="gallery" />
        </button>
      )}
    </div>
  );
}

export function ProjectShowcase({ projects, locale = "en" }: ProjectShowcaseProps) {
  const [view, setView] = useState<(typeof views)[number]["id"]>("list");
  const [preview, setPreview] = useState<Preview | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const galleryButton = useRef<HTMLButtonElement>(null);
  const active = preview?.source ? preview : null;
  const gallery = view === "gallery";

  useLayoutEffect(() => {
    if (!active) return;
    const { anchor } = active;

    function reposition(event?: Event) {
      const rect = anchor.getBoundingClientRect();
      if (event && (rect.bottom <= 0 || rect.top >= window.innerHeight)) {
        // A different row may already have received focus or pointer input this frame.
        setPreview(current => current === active ? null : current);
        return;
      }
      const style = card.current?.style;
      style?.setProperty("--travel", event ? "0ms" : "220ms");
      style?.setProperty("--row-center", `${rect.top + rect.height / 2}px`);
    }

    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") setPreview(null);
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
    // Retain the last illustration during the short fade out.
    setPreview(current => current?.project === project && current.source === source
      ? { ...current, source: null }
      : current);
  }

  function changeView(next: typeof view) {
    setPreview(null);
    setView(next);
  }

  function openGallery() {
    // The list row is about to unmount. Keep keyboard focus on its replacement control.
    galleryButton.current?.focus();
    changeView("gallery");
  }

  return (
    <section id="projects" aria-labelledby="projects-title" data-view={view}>
      <div className="section-heading">
        <h2 id="projects-title">{locale === "en" ? "Selected projects" : "Projets choisis"}</h2>
        <div className="project-views" role="group" aria-label={locale === "en" ? "Project layout" : "Disposition des projets"}>
          {views.map(option => (
            <button
              key={option.id}
              ref={option.id === "gallery" ? galleryButton : undefined}
              type="button"
              title={option[locale]}
              aria-label={option[locale]}
              aria-pressed={view === option.id}
              aria-controls="project-list"
              onClick={() => changeView(option.id)}
            >
              <Icon name={option.id} size={18} />
            </button>
          ))}
        </div>
      </div>
      <InteractiveList id="project-list" className="project-list" key={view}>
        {projects.map(project => (
          <li
            key={project.name}
            onPointerEnter={({ pointerType, currentTarget }) => {
              if (!gallery && pointerType !== "touch") {
                // Focusing a row can scroll another one under a stationary pointer.
                setPreview(current => current?.source === "focus"
                  ? current
                  : { project, anchor: currentTarget, source: "pointer" });
              }
            }}
            onPointerMove={({ pointerType, currentTarget }) => {
              if (pointerType !== "touch" && active?.source === "focus" && active.project !== project) {
                setPreview({ project, anchor: currentTarget, source: "pointer" });
              }
            }}
            onPointerLeave={({ relatedTarget }) => {
              if (relatedTarget instanceof Node && card.current?.contains(relatedTarget)) return;
              clear(project, "pointer");
            }}
            onFocus={({ currentTarget }) => {
              if (!gallery) setPreview({ project, anchor: currentTarget, source: "focus" });
            }}
            onBlur={() => clear(project, "focus")}
          >
            <ProjectRow
              project={project}
              locale={locale}
              gallery={gallery}
              active={active?.project === project}
              openGallery={openGallery}
            />
          </li>
        ))}
      </InteractiveList>
      <a className="text-link all-projects" href={links.repositories} target="_blank" rel="noreferrer">
        {locale === "en" ? "All repositories" : "Tous les dépôts"} <Icon name="arrow" size={14} />
      </a>
      {preview && (
        <div
          ref={card}
          aria-hidden="true"
          className="floating-preview"
          hidden={!active}
          data-testid="project-preview"
          onPointerLeave={() => clear(preview.project, "pointer")}
        >
          <div className="preview-paper">
            <ProjectScene key={preview.project.name} kind={preview.project.previewKind} locale={locale} />
            <div className="preview-caption">
              <span>{preview.project.name}</span>
              <span>{preview.project.technology}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
