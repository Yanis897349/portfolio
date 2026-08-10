"use client";

import { Fragment, useEffect, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";

import { Highlighter } from "@/components/magicui/highlighter";

interface AnnotationStyle {
  action: "underline" | "highlight" | "box" | "circle";
  color: string;
  strokeWidth: number;
  padding: number;
}

interface IntroPiece {
  text: string;
  annotation?: AnnotationStyle;
}

interface IntroLine {
  as: "h1" | "p";
  pieces: IntroPiece[];
}

const introLines: IntroLine[] = [
  {
    as: "h1",
    pieces: [
      { text: "I'm a " },
      {
        text: "software engineer",
        annotation: {
          action: "underline",
          color: "#666666",
          strokeWidth: 1,
          padding: 1,
        },
      },
      { text: " and Epitech student in " },
      { text: "Paris." },
    ],
  },
  {
    as: "p",
    pieces: [
      {
        text: "I build full-stack applications, backend services, and systems-level software with ",
      },
      {
        text: "TypeScript, Go, Rust, and C++",
        annotation: {
          action: "highlight",
          color: "#e2e2e2",
          strokeWidth: 1,
          padding: 1,
        },
      },
      { text: "." },
    ],
  },
  {
    as: "p",
    pieces: [
      {
        text: "I've shipped production systems at Creaboost and Media Service, and co-founded an AI SaaS that reached ",
      },
      {
        text: "~€1K MRR",
        annotation: {
          action: "underline",
          color: "#777777",
          strokeWidth: 1,
          padding: 1,
        },
      },
      { text: "." },
    ],
  },
];

const lengthOf = (value: string) => Array.from(value).length;
const lineText = (line: IntroLine) => line.pieces.map((piece) => piece.text).join("");

interface TimelinePiece extends IntroPiece {
  start: number;
  end: number;
}

interface TimelineLine {
  as: IntroLine["as"];
  fullText: string;
  start: number;
  end: number;
  pieces: TimelinePiece[];
}

const introTimeline = introLines.reduce<TimelineLine[]>((timeline, line) => {
  const start = timeline.at(-1)?.end ?? 0;
  const pieces = line.pieces.reduce<TimelinePiece[]>((pieceTimeline, piece) => {
    const pieceStart = pieceTimeline.at(-1)?.end ?? start;
    return [
      ...pieceTimeline,
      { ...piece, start: pieceStart, end: pieceStart + lengthOf(piece.text) },
    ];
  }, []);
  const fullText = lineText(line);

  return [
    ...timeline,
    {
      as: line.as,
      fullText,
      start,
      end: start + lengthOf(fullText),
      pieces,
    },
  ];
}, []);

const totalCharacters = introTimeline.at(-1)?.end ?? 0;
const subscribeToHydration = () => () => {};

function useHasHydrated() {
  return useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
}

interface TypedIntroProps {
  headingId: string;
  typeSpeed?: number;
  delay?: number;
}

export function TypedIntro({
  headingId,
  typeSpeed = 8,
  delay = 100,
}: TypedIntroProps) {
  const [typedCharacters, setTypedCharacters] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const hasHydrated = useHasHydrated();
  const shouldReduceMotion = hasHydrated && Boolean(prefersReducedMotion);

  useEffect(() => {
    let characterIndex = 0;
    let timer: ReturnType<typeof setTimeout>;

    if (shouldReduceMotion) {
      timer = setTimeout(() => setTypedCharacters(totalCharacters), 0);
      return () => clearTimeout(timer);
    }

    const typeNextCharacter = () => {
      characterIndex += 1;
      setTypedCharacters(characterIndex);

      if (characterIndex < totalCharacters) {
        timer = setTimeout(typeNextCharacter, typeSpeed);
      }
    };

    timer = setTimeout(typeNextCharacter, delay);
    return () => clearTimeout(timer);
  }, [delay, shouldReduceMotion, typeSpeed]);

  return (
    <div className="typed-intro">
      {introTimeline.map((line, lineIndex) => {
        const Component = line.as;
        const showCursor =
          !shouldReduceMotion &&
          typedCharacters >= line.start &&
          typedCharacters < line.end;

        return (
          <Component
            className="typed-intro-line"
            id={lineIndex === 0 ? headingId : undefined}
            key={lineIndex}
          >
            <span className="sr-only">{line.fullText}</span>
            <span className="typed-intro-line-reserve" aria-hidden="true">
              {line.fullText}
            </span>
            <span className="typed-intro-line-visible" aria-hidden="true">
              {line.pieces.map((piece, pieceIndex) => {
                const pieceLength = lengthOf(piece.text);
                const visibleLength = Math.min(
                  pieceLength,
                  Math.max(0, typedCharacters - piece.start),
                );
                const visibleText = Array.from(piece.text).slice(0, visibleLength).join("");
                const isComplete = typedCharacters >= piece.end;

                return piece.annotation ? (
                  <Highlighter
                    action={piece.annotation.action}
                    animationDuration={360}
                    color={piece.annotation.color}
                    iterations={1}
                    key={pieceIndex}
                    multiline
                    padding={piece.annotation.padding}
                    show={isComplete}
                    strokeWidth={piece.annotation.strokeWidth}
                  >
                    {visibleText}
                  </Highlighter>
                ) : (
                  <Fragment key={pieceIndex}>{visibleText}</Fragment>
                );
              })}
              {showCursor ? <span className="typing-animation-cursor">|</span> : null}
            </span>
          </Component>
        );
      })}
    </div>
  );
}
