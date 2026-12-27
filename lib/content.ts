export type Locale = "en" | "fr";
type Localized = Record<Locale, string>;

export const email = "yanis.kernoua@epitech.eu";
export const links = {
  email: `mailto:${email}`,
  github: "https://github.com/Yanis897349/",
  repositories: "https://github.com/Yanis897349?tab=repositories",
  linkedin: "https://www.linkedin.com/in/yanis-k-b78121362",
  resume: "/yanis-kernoua-resume.pdf",
  dexera: "https://usedexera.com/",
  zenask: "https://www.linkedin.com/company/zenask/",
  epitech: "https://www.epitech.eu/",
  beijing: "https://bjtu.edu.cn/",
} as const;

export const profile = {
  name: "Yanis Kernoua",
  role: {
    en: "Software engineer and co-founder of Dexera",
    fr: "Ingénieur logiciel et cofondateur de Dexera",
  },
  title: {
    en: "Yanis Kernoua — Software Engineer & Co-founder of Dexera",
    fr: "Yanis Kernoua — Ingénieur logiciel et cofondateur de Dexera",
  },
  description: {
    en: "Software engineering student at Epitech and co-founder of Dexera. I build tools for on-chain trading and open-source software in Rust, Go, and TypeScript.",
    fr: "Étudiant en informatique à Epitech et cofondateur de Dexera. Je développe des outils de trading on-chain et des logiciels libres en Rust, Go et TypeScript.",
  },
};

export const sections = [
  { id: "about", en: "About", fr: "À propos" },
  { id: "experience", en: "Experience", fr: "Expérience", inset: true },
  { id: "projects", en: "Projects", fr: "Projets", inset: true },
  { id: "education", en: "Education", fr: "Formation", inset: true },
  { id: "faq", en: "FAQ", fr: "FAQ" },
  { id: "contact", en: "Contact", fr: "Contact" },
] as const;

export interface Project {
  readonly name: string;
  readonly description: Localized;
  readonly technology: string;
  readonly url?: string;
  readonly previewKind: "vueling" | "atlas" | "boundary" | "trace" | "culprit" | "raytracer";
}

export type PreviewKind = Project["previewKind"];

export const projects = [
  {
    name: "Vueling Hackathon",
    description: {
      en: "On-device AI translation between cabin crew and passengers in real time.",
      fr: "Traduction par IA en temps réel entre le personnel de bord et les passagers, directement sur l’appareil.",
    },
    // Illustrative stack for the on-device demo. The original tools are unconfirmed.
    technology: "Whisper + ML Kit",
    previewKind: "vueling",
  },
  {
    name: "Trace",
    description: {
      en: "Ask questions about local documents, check sources, and evaluate RAG performance.",
      fr: "Interroger des documents en local, vérifier les sources et évaluer la qualité du RAG.",
    },
    technology: "Go",
    url: "https://github.com/Yanis897349/trace",
    previewKind: "trace",
  },
  {
    name: "Atlas",
    description: {
      en: "Track macroeconomic trends with watchlists and briefs that cite their sources.",
      fr: "Suivre les tendances macroéconomiques grâce à des listes de suivi et à des synthèses sourcées.",
    },
    technology: "Go",
    url: "https://github.com/Yanis897349/atlas",
    previewKind: "atlas",
  },
  {
    name: "Boundary",
    description: {
      en: "A local firewall that checks MCP tool calls against your rules and logs each decision.",
      fr: "Un pare-feu local qui contrôle les appels aux outils MCP et consigne chaque décision.",
    },
    technology: "Rust",
    url: "https://github.com/Yanis897349/boundary",
    previewKind: "boundary",
  },
  {
    name: "Culprit",
    description: {
      en: "A command-line tool that uses Git bisect to find and explain the commit that broke a test.",
      fr: "Un outil en ligne de commande qui utilise Git bisect pour retrouver et expliquer la cause d’une régression.",
    },
    technology: "Rust",
    url: "https://github.com/Yanis897349/culprit",
    previewKind: "culprit",
  },
  {
    name: "Raytracer",
    description: {
      en: "A CPU ray tracer with live scene previews, shadows, and reflections.",
      fr: "Un moteur de rendu par lancer de rayons sur CPU, avec prévisualisation, ombres et reflets.",
    },
    technology: "C++",
    url: "https://github.com/Yanis897349/raytracer",
    previewKind: "raytracer",
  },
] as const satisfies readonly Project[];

export interface Experience {
  readonly company: string;
  readonly role: Localized;
  readonly start: string;
  readonly end?: string;
  readonly location: Localized;
  readonly description: Localized;
  readonly logo?: string;
  readonly url?: string;
}

const cofounder = { en: "Co-founder", fr: "Cofondateur" };
const intern = { en: "Software Engineer Intern", fr: "Stagiaire en développement logiciel" };
const remote = { en: "Remote, France", fr: "France, à distance" };

export const experiences: readonly Experience[] = [
  {
    company: "Dexera",
    role: cofounder,
    start: "2026-12",
    location: { en: "Paris, France", fr: "Paris, France" },
    description: {
      en: "I lead development of our trading workspace in Next.js and Rust. Our team of six delivers live prices, historical candlestick charts, and alerts across about 195 markets.",
      fr: "Je pilote le développement de notre plateforme de trading en Next.js et Rust. À six, nous fournissons les cours en temps réel, les graphiques en chandeliers et les alertes pour environ 195 marchés.",
    },
    logo: "/images/dexera.png",
    url: links.dexera,
  },
  {
    company: "CreaBoost",
    role: intern,
    start: "2025-09",
    end: "2026-07",
    location: remote,
    description: {
      en: "I integrated ad providers into Discover so teams could find, analyze, and share ads in one place. I cut duplicate API calls by about 30% and browsing latency by roughly 20% with caching and a CDN.",
      fr: "J’ai intégré plusieurs sources de publicités à Discover pour faciliter la recherche, l’analyse et le partage des créations. La mise en cache et la diffusion des médias via un CDN ont réduit les appels redondants d’environ 30 % et la latence d’environ 20 %.",
    },
    logo: "/images/creaboost.png",
    url: "https://www.linkedin.com/company/creaboost/",
  },
  {
    company: "Zenask",
    role: cofounder,
    start: "2025-12",
    end: "2026-06",
    location: remote,
    description: {
      en: "I designed the system that routed Instagram messages to different language models based on the conversation. I shipped over 25 versions of the app with Next.js, a Rust backend, and PostgreSQL on Neon.",
      fr: "J’ai conçu le système qui dirigeait les messages Instagram vers différents modèles de langage selon le contexte de la conversation. J’ai livré plus de 25 versions de l’application en Next.js, avec un backend Rust et PostgreSQL sur Neon.",
    },
    logo: "/images/zenask.png",
    url: links.zenask,
  },
  {
    company: "MediaService",
    role: intern,
    start: "2024-09",
    end: "2024-12",
    location: { en: "On-site in Paris, France", fr: "Sur site à Paris, France" },
    description: {
      en: "I built a Next.js booking platform that handled over 50 appointments a month. It reduced scheduling errors by 80% and cut the time spent scheduling by 40%. I also set up hosting, DNS, and TLS.",
      fr: "J’ai créé une plateforme de réservation en Next.js pour plus de 50 rendez-vous par mois. Elle a réduit les erreurs de planification de 80 % et le temps de gestion de 40 %. J’ai également configuré l’hébergement, le DNS et le chiffrement TLS.",
    },
    logo: "/images/mediaservice.png",
  },
  {
    company: "Freelance",
    role: { en: "Developer", fr: "Développeur" },
    start: "2021-12",
    end: "2023-12",
    location: { en: "Remote from Paris, France", fr: "À distance depuis Paris, France" },
    description: {
      en: "I wrote custom trading indicators in C++ and Pine Script and integrated the TradingView and MetaTrader APIs for more than 10 clients.",
      fr: "J’ai créé des indicateurs de trading sur mesure en C++ et Pine Script et intégré les API de TradingView et MetaTrader pour plus de dix clients.",
    },
  },
];

export const education = [
  {
    school: "Epitech",
    program: { en: "Software Engineering Expert", fr: "Expert en ingénierie logicielle" },
    start: "2023-09",
    end: "2028-06",
    logo: "/images/epitech.png",
    url: links.epitech,
  },
  {
    school: "Beijing Jiaotong University",
    program: { en: "Software Engineering Exchange", fr: "Échange en génie logiciel" },
    start: "2026-09",
    end: "2027-06",
    logo: "/images/beijing-jiaotong.png",
    url: links.beijing,
  },
  {
    school: "Lycée Louis-le-Grand",
    program: { en: "High School Diploma", fr: "Baccalauréat" },
    start: "2017-09",
    end: "2020-06",
    logo: "/images/louis-le-grand.png",
    url: "https://louislegrand.fr/",
  },
] as const;

export const certification = {
  name: "AWS Certified Solutions Architect – Associate",
  issuer: "Amazon Web Services",
  issued: "2025-02",
  expires: "2028-02",
  logo: "/images/aws.png",
  url: "https://aws.amazon.com/certification/certified-solutions-architect-associate/",
} as const;

export const skills = [
  "TypeScript", "Rust", "Go", "C/C++", "Python", "SQL", "Pine Script",
  "Next.js", "React", "Node.js", "PostgreSQL",
  "AWS", "Docker", "GitLab CI/CD", "Cloudflare", "DNS", "SSL/TLS", "CDN",
] as const;
