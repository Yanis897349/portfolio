"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

interface SparkleData {
  id: string;
  x: string;
  y: string;
  color: string;
  delay: number;
  scale: number;
}

interface SparklesTextProps {
  children: ReactNode;
  className?: string;
  sparklesCount?: number;
  colors?: { first: string; second: string };
}

const defaultColors = { first: "#222222", second: "#777777" };

function createSparkle(index: number, colors: SparklesTextProps["colors"]): SparkleData {
  const palette = colors ?? { first: "#222222", second: "#777777" };
  return {
    id: `${index}-${Date.now()}`,
    x: `${Math.random() * 100}%`,
    y: `${Math.random() * 100}%`,
    color: Math.random() > 0.5 ? palette.first : palette.second,
    delay: Math.random() * 0.25,
    scale: Math.random() * 0.35 + 0.35,
  };
}

export function SparklesText({
  children,
  className,
  sparklesCount = 3,
  colors = defaultColors,
}: SparklesTextProps) {
  const [isActive, setIsActive] = useState(false);
  const [sparkles, setSparkles] = useState<SparkleData[]>([]);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isActive || shouldReduceMotion) return;
    const timer = setTimeout(() => {
      setSparkles(Array.from({ length: sparklesCount }, (_, index) => createSparkle(index, colors)));
    }, 0);
    return () => clearTimeout(timer);
  }, [colors, isActive, shouldReduceMotion, sparklesCount]);

  return (
    <span
      className={`sparkles-text${className ? ` ${className}` : ""}`}
      aria-hidden="true"
      onMouseEnter={() => setIsActive(true)}
      onMouseLeave={() => setIsActive(false)}
    >
      {isActive && !shouldReduceMotion
        ? sparkles.map((sparkle) => (
            <motion.svg
              className="sparkles-text-star"
              key={sparkle.id}
              initial={{ opacity: 0, scale: 0, rotate: 70 }}
              animate={{ opacity: [0, 0.9, 0], scale: [0, sparkle.scale, 0], rotate: [70, 115, 145] }}
              transition={{ duration: 0.75, repeat: Infinity, delay: sparkle.delay }}
              style={{ left: sparkle.x, top: sparkle.y, color: sparkle.color }}
              width="12"
              height="12"
              viewBox="0 0 21 21"
            >
              <path
                d="M9.83.84c.23-.63 1.12-.63 1.35 0l.68 1.88c.54 1.47.53 3.67 1.64 4.78 1.11 1.11 3.31 1.1 4.78 1.64l1.88.69c.63.23.63 1.12 0 1.35l-1.88.68c-1.47.54-3.67.53-4.78 1.64-1.11 1.11-1.1 3.31-1.64 4.78l-.68 1.88c-.23.63-1.12.63-1.35 0l-.69-1.88c-.54-1.47-.53-3.67-1.64-4.78-1.11-1.11-3.31-1.1-4.78-1.64l-1.88-.68c-.63-.23-.63-1.12 0-1.35l1.88-.69c1.47-.54 3.67-.53 4.78-1.64 1.11-1.11 1.1-3.31 1.64-4.78L9.83.84Z"
                fill="currentColor"
              />
            </motion.svg>
          ))
        : null}
      <strong>{children}</strong>
    </span>
  );
}
