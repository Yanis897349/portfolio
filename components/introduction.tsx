"use client";

import Image from "next/image";
import { Children, type ReactNode, useEffect, useRef } from "react";

import { links, type Locale } from "@/lib/content";

const openingPace = [33, 19, 27, 22, 18, 25];
const beats = [0, 0, 24, 6, 0, 35];
const slips = new Map([["software", "rae"], ["l’informatique", "uqe"]]);

// The real words keep their final line breaks, link names and copyable spelling.
// Only the current word gets a temporary, decorative layer above it.
function Words({ children }: { children: string }) {
  // Include spaces in the same selection boundary as the word they belong to.
  return children.trim().split(" ").map((word, index, words) => (
    <span className="word" key={index}>
      {index === 0 && children.startsWith(" ") && " "}
      <span className="letters">{word}<span aria-hidden="true" /></span>
      {(index < words.length - 1 || children.endsWith(" ")) && " "}
    </span>
  ));
}

function Paragraph({ children }: { children: ReactNode }) {
  return (
    <p>
      {Children.map(children, part => typeof part === "string" ? <Words>{part}</Words> : part)}
    </p>
  );
}

function* keystrokes(word: string, intro: HTMLElement): Generator<[string, number]> {
  const slip = slips.get(word);
  const stem = slip ? word.slice(0, -slip.length) : word;
  for (let i = 0; i < stem.length; i++) {
    yield [stem.slice(0, i + 1), openingPace[i % openingPace.length]];
  }
  if (!slip) return;

  // Hesitate, backspace quickly, then type the ending a little more deliberately.
  for (let i = 1; i <= slip.length; i++) {
    if (i === slip.length) intro.dataset.phase = "correcting";
    yield [stem + slip.slice(0, i), i === slip.length ? 390 : 60];
  }
  for (let i = slip.length - 1; i >= 0; i--) {
    yield [stem + slip.slice(0, i), i === 0 ? 150 : 55];
  }
  for (let i = stem.length + 1; i <= word.length; i++) {
    yield [word.slice(0, i), 74];
  }
}

function* typeIntroduction(intro: HTMLDivElement) {
  const words = intro.querySelectorAll<HTMLElement>(".word");
  intro.dataset.phase = "typing";
  for (const [index, word] of words.entries()) {
    const surface = word.querySelector<HTMLElement>("[aria-hidden]")!;
    const text = word.textContent.trim();
    if (index < 3) {
      for (const [letters, delay] of keystrokes(text, intro)) {
        surface.dataset.typed = letters;
        yield delay;
      }
      word.dataset.done = "";
      if (slips.has(text)) intro.dataset.phase = "writing";
    } else {
      // The opening is handwritten. The rest arrives in short runs of whole words.
      const beat = 37 + 6 * Math.min(text.length, 10) + beats[index % beats.length];
      surface.style.setProperty("--beat", `${beat}ms`);
      surface.dataset.typed = text;
      word.dataset.done = "stream";
      yield beat;
      surface.style.removeProperty("--beat");
    }
    if (text.endsWith(".")) yield 150;
    else if (text.endsWith(",")) yield 55;
    delete surface.dataset.typed;
  }
}

function WritingStatus({ locale }: { locale: Locale }) {
  const english = locale === "en";
  const skip = english ? "Show full introduction" : "Afficher toute la présentation";
  return (
    <button className="writing-status" type="button" aria-label={skip}>
      <span className="writing" aria-hidden="true">
        <svg viewBox="0 0 20 20">
          <path d="M3 14.5 4 11 13.5 1.5a1.4 1.4 0 0 1 2 0L17 3a1.4 1.4 0 0 1 0 2l-9.5 9.5-4.5 1Z M12 3l3.5 3.5" />
          <path d="M3 18q2-2 4 0t4 0 4 0" />
        </svg>
        <span>{english ? "Writing…" : "J’écris…"}</span>
      </span>
      <span className="correcting" aria-hidden="true">
        <svg viewBox="0 0 20 20">
          <path d="M7 4h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H7l-6-6Z M9.5 8l4 4m0-4-4 4" />
        </svg>
        {english ? "Oops!" : "Oups !"}
      </span>
      <span className="skip" aria-hidden="true">
        <svg viewBox="0 0 20 20"><path d="m4 5 5 5-5 5m7-10 5 5-5 5" /></svg>
        {english ? "Show all" : "Tout lire"}
      </span>
    </button>
  );
}

export function Introduction({ locale }: { locale: Locale }) {
  const intro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = intro.current!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference) and (forced-colors: none)");
    const listeners = new AbortController();
    const sequence = typeIntroduction(element);
    let frame: number;
    let nextAt = performance.now();

    function finish() {
      cancelAnimationFrame(frame);
      listeners.abort();
      const active = element.querySelector<HTMLElement>("[data-typed]");
      active?.removeAttribute("data-typed");
      active?.style.removeProperty("--beat");
      delete element.dataset.phase;
      element.dataset.state = "complete";
    }

    // Consume all keystrokes due this frame so slower screens keep the same pacing.
    function advance(now: number) {
      while (nextAt <= now) {
        const next = sequence.next();
        if (next.done) return finish();
        nextAt += next.value;
      }
      frame = requestAnimationFrame(advance);
    }

    // If hydration arrives late, leave the already visible text alone.
    if (!motion.matches || document.hidden || location.hash || !element.getAnimations().length) {
      finish();
      return;
    }

    const { signal } = listeners;
    motion.addEventListener("change", finish, { signal });
    document.addEventListener("visibilitychange", finish, { signal });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") finish();
    }, { signal });
    function selecting() {
      const selection = window.getSelection();
      return selection && !selection.isCollapsed && selection.containsNode(element, true);
    }

    window.addEventListener("scroll", () => {
      if (!selecting()) finish();
    }, { signal, passive: true });
    element.addEventListener("focusin", event => {
      if (event.target instanceof Element && event.target.matches("a:focus-visible")) finish();
    }, { signal });
    // WebKit can report the click after a tap as a mouse event.
    let touch = false;
    element.addEventListener("pointerdown", event => {
      touch = event.pointerType === "touch";
    }, { signal });
    element.addEventListener("click", event => {
      if (event.target instanceof Element && event.target.closest(".writing-status")) return finish();
      // Leave the first mouse click on text available for double-click selection.
      if (selecting()) return;
      const word = event.target instanceof Element && event.target.closest(".word");
      if (touch || !word) finish();
    }, { signal });
    element.dataset.state = "typing";
    advance(nextAt);
    return () => {
      finish();
      delete element.dataset.state;
    };
  }, []);

  const dexera = (
    <a className="brand dexera" href={links.dexera} target="_blank" rel="noreferrer">
      <Image src="/images/dexera.png" width={18} height={18} alt="" unoptimized />
      <span>
        <Words>Dexera</Words>
        <svg viewBox="0 0 52 5" fill="none" aria-hidden="true">
          <path pathLength="1" d="M1 3.2Q23 -.3 51 3.5" stroke="currentColor" strokeLinecap="round" />
        </svg>
      </span>
    </a>
  );
  const zenask = (
    <a className="brand" href={links.zenask} target="_blank" rel="noreferrer">
      <Image src="/images/zenask.png" width={18} height={18} alt="" unoptimized />
      <Words>Zenask</Words>
    </a>
  );

  const epitech = (
    <a href={links.epitech} target="_blank" rel="noreferrer"><Words>Epitech</Words></a>
  );
  const bjtu = (
    <a href={links.beijing} target="_blank" rel="noreferrer"><Words>Beijing Jiaotong University</Words></a>
  );

  return (
    <div className="intro" ref={intro}>
      <WritingStatus locale={locale} />
      {locale === "en" ? (
        <>
          <Paragraph>
            I study software engineering at {epitech} in Paris.
            I’m spending this year on exchange at {bjtu}.
          </Paragraph>
          <Paragraph>
            I lead development at {dexera}, where we build tools for traders to design
            and run strategies on-chain.
          </Paragraph>
          <Paragraph>
            Before that, I co-founded {zenask}. We built AI sales agents for coaches and
            bootstrapped the company to $50K in six months.
          </Paragraph>
        </>
      ) : (
        <>
          <Paragraph>
            J’étudie l’informatique à {epitech}, à Paris.
            Cette année, je suis en échange à {bjtu}.
          </Paragraph>
          <Paragraph>
            Je pilote le développement de {dexera}, une plateforme qui permet aux traders
            de concevoir et d’exécuter leurs stratégies on-chain.
          </Paragraph>
          <Paragraph>
            Auparavant, j’ai cofondé {zenask}. Nous avons créé des agents commerciaux IA pour
            les coachs et atteint 50 000 $ en six mois sans lever de fonds.
          </Paragraph>
        </>
      )}
    </div>
  );
}
