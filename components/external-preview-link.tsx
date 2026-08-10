"use client";

import {
  useCallback,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

interface ExternalPreviewLinkProps {
  children: ReactNode;
  url: string;
  domain: string;
  title: string;
  category: string;
  description: string;
  meta: string;
}

const cardWidth = 320;
const cardHeight = 220;
const edge = 20;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

export function ExternalPreviewLink({
  children,
  url,
  domain,
  title,
  category,
  description,
  meta,
}: ExternalPreviewLinkProps) {
  const [isOpen, setIsOpen] = useState(false);
  const hasPreviewPosition = useRef(false);
  const shouldReduceMotion = useReducedMotion();
  const rawX = useMotionValue(edge);
  const rawY = useMotionValue(edge);
  const x = useSpring(rawX, { stiffness: 520, damping: 42, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 520, damping: 42, mass: 0.45 });

  const placePreview = useCallback(
    (clientX: number, clientY: number) => {
      if (typeof window === "undefined" || shouldReduceMotion) return;

      const preferredX = clientX + 28;
      const fallbackX = clientX - cardWidth - 28;
      const nextX =
        preferredX + cardWidth + edge <= window.innerWidth
          ? preferredX
          : fallbackX;
      const clampedX = clamp(nextX, edge, window.innerWidth - cardWidth - edge);
      const clampedY = clamp(
        clientY - cardHeight / 2,
        edge,
        window.innerHeight - cardHeight - edge,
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

  const openPreview = (clientX: number, clientY: number) => {
    placePreview(clientX, clientY);
    setIsOpen(true);
  };

  const handlePointerEnter = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType === "touch") return;
    openPreview(event.clientX, event.clientY);
  };

  const handleFocus = (event: FocusEvent<HTMLAnchorElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    openPreview(rect.right, rect.top + rect.height / 2);
  };

  return (
    <MotionConfig reducedMotion="user">
      <span className="external-preview-link">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          onPointerEnter={handlePointerEnter}
          onPointerMove={(event) => {
            if (event.pointerType !== "touch") {
              placePreview(event.clientX, event.clientY);
            }
          }}
          onPointerLeave={() => setIsOpen(false)}
          onFocus={handleFocus}
          onBlur={() => setIsOpen(false)}
        >
          {children}
        </a>

        <AnimatePresence>
          {isOpen ? (
            <motion.span
              className="floating-preview external-preview-card"
              data-testid={`external-preview-${title.toLowerCase()}`}
              aria-hidden="true"
              style={shouldReduceMotion ? undefined : { x, y }}
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.06 } }}
              transition={{ type: "spring", duration: 0.24, bounce: 0.12 }}
            >
              <span className="external-preview-domain">{domain}</span>
              <span className="external-preview-title">{title}</span>
              <span className="external-preview-category">{category}</span>
              <span className="external-preview-description">{description}</span>
              <span className="external-preview-meta">{meta}</span>
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>
    </MotionConfig>
  );
}
