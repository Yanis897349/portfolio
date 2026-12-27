"use client";

import Image from "next/image";
import type { KeyboardEvent } from "react";

import { Icon } from "@/components/icons";
import { projects, type Locale } from "@/lib/content";

function ProjectLink({ name }: { name: "Trace" | "Culprit" }) {
  const project = projects.find(project => project.name === name);
  if (!project || !("url" in project)) return name;
  return (
    <a href={project.url} target="_blank" rel="noreferrer">
      {project.name}<Icon name="arrow" size={14} />
    </a>
  );
}

function navigate(event: KeyboardEvent<HTMLDetailsElement>) {
  const item = event.currentTarget;
  if (event.key === "Escape" && item.open) {
    item.open = false;
    item.querySelector("summary")!.focus();
    return;
  }
  if (!(event.target instanceof HTMLElement) || event.target.tagName !== "SUMMARY") return;

  const questions = Array.from(item.parentElement!.querySelectorAll("summary"));
  const index = questions.indexOf(event.target);
  const count = questions.length;
  let next: number;
  switch (event.key) {
    case "ArrowUp": next = (index + count - 1) % count; break;
    case "ArrowDown": next = (index + 1) % count; break;
    case "Home": next = 0; break;
    case "End": next = count - 1; break;
    default: return;
  }
  event.preventDefault();
  questions[next].focus();
}

export function Questions({ locale }: { locale: Locale }) {
  const english = locale === "en";
  const questions = [
    {
      id: "stack",
      question: english ? "What’s your go-to stack?" : "Tu développes avec quoi ?",
      answer: english
        ? "I use TypeScript and Next.js for the interface and Rust for the backend. At Zenask, I paired that stack with PostgreSQL on Neon."
        : "Chez Dexera, je développe l’interface en TypeScript avec Next.js et le backend en Rust. Chez Zenask, j’utilisais la même stack avec PostgreSQL sur Neon.",
    },
    {
      id: "ai",
      question: english ? "How have you used AI?" : "Et l’IA dans tout ça ?",
      answer: english
        ? <>At Zenask, I built a system that chose which model answered each Instagram message. In <ProjectLink name="Trace" />, you can check an answer against the passages it cites from your own documents.</>
        : <>Chez Zenask, j’ai créé un système qui choisissait quel modèle répondait à chaque message Instagram. Avec <ProjectLink name="Trace" />, tu peux vérifier chaque réponse en relisant les passages cités dans tes documents.</>,
    },
    {
      id: "first-project",
      question: english ? "Which project should I try first?" : "Par quel projet commencer ?",
      answer: english
        ? <>If you’ve ever said “this worked yesterday,” try <ProjectLink name="Culprit" />. Give it a failing test and it finds the commit that broke it, then explains what changed.</>
        : <>Si tu t’es déjà dit « ça marchait hier », essaie <ProjectLink name="Culprit" />. Donne-lui un test qui échoue et il retrouve le commit qui l’a cassé, puis t’explique ce qui a changé.</>,
    },
  ];

  return (
    <section id="faq" aria-labelledby="faq-title">
      <div className="section-heading">
        <h2 id="faq-title">{english ? "Quick questions" : "Questions rapides"}</h2>
      </div>
      <div className="questions">
        {questions.map(({ id, question, answer }) => (
          <details key={id} name="faq" onKeyDown={navigate}>
            <summary>{question}<span aria-hidden="true" /></summary>
            <div className="disclosure-panel">
              <div className="reply">
                <p id={id}>{answer}</p>
                <Image src="/images/avatar.jpg" alt="" width={32} height={32} />
              </div>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
