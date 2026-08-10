"use client";

import {
  useCallback,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

import { ProjectScene } from "@/components/project-scenes";
import type { Project } from "@/lib/content";

interface ProjectShowcaseProps {
  projects: readonly Project[];
}

const spring = {
  fast: { type: "spring" as const, duration: 0.08, bounce: 0 },
  moderate: { type: "spring" as const, duration: 0.16, bounce: 0 },
  slow: { type: "spring" as const, duration: 0.24, bounce: 0.12 },
};

const fontWeights = {
  normal: "'wght' 400, 'opsz' 14",
  medium: "'wght' 450, 'opsz' 15",
  semibold: "'wght' 550, 'opsz' 20",
};

const previewWidth = 320;
const previewHeight = 220;
const edge = 20;
const proximityThreshold = 24;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

export function ProjectShowcase({ projects }: ProjectShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const hasPreviewPosition = useRef(false);
  const focusedIndex = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const rawX = useMotionValue(edge);
  const rawY = useMotionValue(edge);
  const x = useSpring(rawX, { stiffness: 520, damping: 42, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 520, damping: 42, mass: 0.45 });

  const placePreview = useCallback(
    (clientX: number, clientY: number) => {
      if (typeof window === "undefined" || shouldReduceMotion) return;

      const preferredX = clientX + 28;
      const fallbackX = clientX - previewWidth - 28;
      const nextX =
        preferredX + previewWidth + edge <= window.innerWidth
          ? preferredX
          : fallbackX;

      const clampedX = clamp(nextX, edge, window.innerWidth - previewWidth - edge);
      const clampedY = clamp(
        clientY - previewHeight / 2,
        edge,
        window.innerHeight - previewHeight - edge,
      );

      if (!hasPreviewPosition.current) {
        x.jump(clampedX);
        y.jump(clampedY);
        hasPreviewPosition.current = true;
        return;
      }

      rawX.set(clampedX);
      rawY.set(clampedY);
    },
    [rawX, rawY, shouldReduceMotion, x, y],
  );

  const handlePointerEnter = (
    index: number,
    event: PointerEvent<HTMLAnchorElement>,
  ) => {
    if (event.pointerType === "touch") return;
    placePreview(event.clientX, event.clientY);

    if (focusedIndex.current !== null) {
      setActiveIndex(focusedIndex.current);
      return;
    }
    setActiveIndex(index);
  };

  const handleProximityMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    placePreview(event.clientX, event.clientY);

    const links = sectionRef.current?.querySelectorAll<HTMLAnchorElement>(
      "a[data-project-index]",
    );
    if (!links) return;

    let closestIndex: number | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    links.forEach((link) => {
      const rect = link.getBoundingClientRect();
      const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
      const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
      const distance = Math.hypot(dx, dy);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = Number(link.dataset.projectIndex);
      }
    });

    setActiveIndex(closestDistance <= proximityThreshold ? closestIndex : null);
  };

  const handleFocus = (
    index: number,
    event: FocusEvent<HTMLAnchorElement>,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    focusedIndex.current = index;
    placePreview(rect.right, rect.top + rect.height / 2);
    setActiveIndex(index);
  };

  const handleBlur = (index: number) => {
    if (focusedIndex.current === index) focusedIndex.current = null;
    setActiveIndex(null);
  };

  const activeProject = activeIndex === null ? null : projects[activeIndex];

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        className="work-section simple-section"
        aria-labelledby="work-title"
        onPointerMove={handleProximityMove}
        onPointerLeave={() => {
          if (focusedIndex.current === null) setActiveIndex(null);
        }}
      >
        <h2 id="work-title">selected work</h2>

        <div className="project-list">
          {projects.map((project, index) => {
            const distance = activeIndex === null ? null : Math.abs(activeIndex - index);
            const isActive = activeIndex === index;
            const isNeighbor = distance === 1;

            return (
              <article className="project-item" key={project.name}>
                <h3>
                  <motion.a
                    className="project-link"
                    initial={false}
                    data-active={isActive ? "true" : "false"}
                    data-neighbor={isNeighbor ? "true" : "false"}
                    data-project={project.name}
                    data-project-index={index}
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${project.name}: ${project.description}. ${project.previewAlt} Opens GitHub repository in a new tab.`}
                    animate={{
                      color: isActive
                        ? "#191919"
                        : activeIndex !== null && !isNeighbor
                          ? "#8a8a8a"
                          : isNeighbor
                            ? "#555555"
                            : "#222222",
                      fontVariationSettings: isActive
                        ? fontWeights.semibold
                        : isNeighbor
                          ? fontWeights.medium
                          : fontWeights.normal,
                    }}
                    transition={spring.fast}
                    onPointerEnter={(event) => handlePointerEnter(index, event)}
                    onFocus={(event) => handleFocus(index, event)}
                    onBlur={() => handleBlur(index)}
                  >
                    <span>{project.name}</span>
                    <motion.span
                      className="project-arrow"
                      aria-hidden="true"
                      initial={false}
                      animate={{
                        opacity: isActive ? 1 : 0,
                        x: isActive && !shouldReduceMotion ? 0 : -3,
                        y: isActive && !shouldReduceMotion ? 0 : 3,
                      }}
                      transition={spring.fast}
                    >
                      ↗
                    </motion.span>
                    <motion.span
                      className="project-underline"
                      aria-hidden="true"
                      initial={false}
                      animate={{ scaleX: isActive ? 1 : 0 }}
                      transition={spring.moderate}
                    />
                  </motion.a>
                </h3>
                <p>{project.description}.</p>
                <span className="project-language">{project.language}</span>
              </article>
            );
          })}
        </div>

        <a
          className="all-projects-link"
          href="https://github.com/Yanis897349?tab=repositories"
          target="_blank"
          rel="noreferrer"
        >
          all repositories ↗
        </a>

        <div className="floating-preview-layer" aria-hidden="true">
          <AnimatePresence mode="wait">
            {activeProject ? (
              <motion.aside
                className="floating-preview"
                data-testid="project-preview"
                key={activeProject.previewKind}
                initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.06 } }}
                transition={spring.slow}
                style={shouldReduceMotion ? undefined : { x, y }}
              >
                <div className="preview-topline">
                  <span>{activeProject.name}</span>
                  <span>{activeProject.language}</span>
                </div>
                <ProjectScene kind={activeProject.previewKind} />
              </motion.aside>
            ) : null}
          </AnimatePresence>
        </div>
      </section>
    </MotionConfig>
  );
}
