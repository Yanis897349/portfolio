"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { annotate } from "rough-notation";
import type { RoughAnnotation } from "rough-notation/lib/model";

type AnnotationAction =
  | "highlight"
  | "underline"
  | "box"
  | "circle"
  | "strike-through"
  | "crossed-off"
  | "bracket";

interface HighlighterProps {
  children: ReactNode;
  action?: AnnotationAction;
  color?: string;
  strokeWidth?: number;
  animationDuration?: number;
  iterations?: number;
  padding?: number;
  multiline?: boolean;
  isView?: boolean;
  show?: boolean;
}

export function Highlighter({
  children,
  action = "highlight",
  color = "#d9d9d9",
  strokeWidth = 1.5,
  animationDuration = 500,
  iterations = 2,
  padding = 2,
  multiline = true,
  isView = false,
  show = true,
}: HighlighterProps) {
  const elementRef = useRef<HTMLSpanElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useLayoutEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    let annotation: RoughAnnotation | null = null;
    let resizeObserver: ResizeObserver | null = null;
    const isVisible =
      show && (!isView || element.getBoundingClientRect().top < window.innerHeight);

    if (isVisible) {
      annotation = annotate(element, {
        type: action,
        color,
        strokeWidth,
        animationDuration: shouldReduceMotion ? 0 : animationDuration,
        iterations,
        padding,
        multiline,
      });
      annotation.show();

      resizeObserver = new ResizeObserver(() => {
        annotation?.hide();
        annotation?.show();
      });
      resizeObserver.observe(element);
    }

    return () => {
      annotation?.remove();
      resizeObserver?.disconnect();
    };
  }, [
    action,
    animationDuration,
    color,
    isView,
    iterations,
    multiline,
    padding,
    shouldReduceMotion,
    show,
    strokeWidth,
  ]);

  return (
    <span
      ref={elementRef}
      className="relative inline-block bg-transparent"
      data-highlighter-state={show ? "visible" : "pending"}
    >
      {children}
    </span>
  );
}
