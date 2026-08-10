export type PreviewKind =
  | "atlas"
  | "boundary"
  | "trace"
  | "culprit"
  | "raytracer";

export interface Project {
  readonly name: string;
  readonly description: string;
  readonly language: string;
  readonly url: string;
  readonly previewKind: PreviewKind;
  readonly previewAlt: string;
}

export interface Experience {
  readonly role: string;
  readonly company: string;
  readonly period: string;
  readonly description: string;
}

export const projects = [
  {
    name: "Atlas",
    description:
      "an open-source macro intelligence platform for cited briefs, narratives, and watchlists",
    language: "Go",
    url: "https://github.com/Yanis897349/atlas",
    previewKind: "atlas",
    previewAlt:
      "A macro brief interface showing market signals, cited sources, and a watchlist.",
  },
  {
    name: "Boundary",
    description:
      "a local MCP security firewall for policy enforcement, audit logs, and prompt-injection protection",
    language: "Rust",
    url: "https://github.com/Yanis897349/boundary",
    previewKind: "boundary",
    previewAlt:
      "A security audit interface showing allowed and blocked MCP tool calls.",
  },
  {
    name: "Trace",
    description:
      "a privacy-first document QA workbench with local ingestion, citations, and RAG evaluation",
    language: "Go",
    url: "https://github.com/Yanis897349/trace",
    previewKind: "trace",
    previewAlt:
      "A document question-and-answer interface with citation markers and evaluation metrics.",
  },
  {
    name: "Culprit",
    description:
      "an AI-assisted Git bisect CLI that finds and explains the commit that introduced a failure",
    language: "Rust",
    url: "https://github.com/Yanis897349/culprit",
    previewKind: "culprit",
    previewAlt:
      "A terminal running Git bisect and identifying the first bad commit.",
  },
  {
    name: "Raytracer",
    description:
      "a CPU renderer with configurable scenes, real-time previews, lighting, shadows, and reflections",
    language: "C++",
    url: "https://github.com/Yanis897349/raytracer",
    previewKind: "raytracer",
    previewAlt:
      "A geometric raytracing scene with a reflective sphere, light rays, and cast shadows.",
  },
] as const satisfies readonly Project[];

export const experiences = [
  {
    role: "Software Engineer Intern",
    company: "Creaboost",
    period: "Sep 2025 - Jul 2026",
    description:
      "Built Discover’s provider integrations and CDN-backed media delivery across Next.js and backend services, cutting duplicate calls by ~30% and browsing latency by ~20%.",
  },
  {
    role: "Co-Founder & CTO",
    company: "Zenask",
    period: "Dec 2025 - Jun 2026",
    description:
      "Led an AI SaaS from zero to MVP across architecture, full-stack delivery, and deployment. Shipped 25+ product iterations and reached ~€1K MRR.",
  },
  {
    role: "Software Engineer Intern",
    company: "Media Service",
    period: "Sep 2024 - Dec 2024",
    description:
      "Built a production booking platform supporting 50+ monthly appointments, reducing scheduling time by 40% and booking errors by 80%.",
  },
  {
    role: "Freelance Developer",
    company: "Independent",
    period: "2021 - 2023",
    description:
      "Delivered C++ and Pine Script indicators for 10+ trading clients, with selected backtests improving by 5 to 15%.",
  },
] as const satisfies readonly Experience[];

export const links = {
  email: "mailto:yanis.kernoua@epitech.eu",
  github: "https://github.com/Yanis897349/",
  linkedin: "https://www.linkedin.com/in/yanis-k-b78121362",
  resume: "/yanis-kernoua-resume.pdf",
} as const;
