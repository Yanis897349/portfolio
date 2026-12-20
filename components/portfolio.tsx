import Image from "next/image";
import Link from "next/link";

import { CityClock } from "@/components/city-clock";
import { ContactEmail } from "@/components/contact-email";
import { Education, Experience } from "@/components/history";
import { GitHubIcon, Icon, LinkedInIcon, Sparkles } from "@/components/icons";
import { ProjectShowcase } from "@/components/project-showcase";
import { SectionIndex } from "@/components/section-index";
import { ThemeToggle } from "@/components/theme-toggle";
import { certification, education, links, profile, projects, stack, type Locale } from "@/lib/content";
import { paths, siteUrl } from "@/lib/site";

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteUrl.toString(),
  email: links.email,
  jobTitle: "Software Engineer and Co-founder",
  worksFor: { "@type": "Organization", name: "Dexera", url: links.dexera },
  address: { "@type": "PostalAddress", addressLocality: "Paris", addressCountry: "FR" },
  affiliation: education.slice(0, 2).map(({ school, url }) => ({
    "@type": "CollegeOrUniversity",
    name: school,
    url,
  })),
  hasCredential: {
    "@type": "EducationalOccupationalCredential",
    name: certification.name,
    recognizedBy: { "@type": "Organization", name: certification.issuer },
  },
  sameAs: [links.github, links.linkedin],
  knowsAbout: stack.flatMap((group) => group.items.split(", ")),
  knowsLanguage: ["fr", "en", "zh"],
};

function About({ locale }: { locale: Locale }) {
  const dexera = (
    <a className="brand dexera" href={links.dexera} target="_blank" rel="noreferrer">
      <Image src="/images/dexera.png" width={18} height={18} alt="" unoptimized />
      <span>
        Dexera
        <svg viewBox="0 0 52 5" fill="none" aria-hidden="true">
          <path pathLength="1" d="M1 3.2Q23 -.3 51 3.5" stroke="currentColor" strokeLinecap="round" />
        </svg>
      </span>
    </a>
  );
  const zenask = (
    <a className="brand" href={links.zenask} target="_blank" rel="noreferrer">
      <Image src="/images/zenask.png" width={18} height={18} alt="" unoptimized />
      Zenask
    </a>
  );

  return (
    <section id="about" aria-labelledby="profile-name">
      <header className="identity">
        <div>
          <h1 id="profile-name">
            <a href="#top">{profile.name}<Sparkles /></a>
          </h1>
          <p>{profile.role[locale]}</p>
        </div>
        <nav aria-label={locale === "en" ? "Contact and profiles" : "Contact et profils"}>
          <a className="icon-link" href={links.email} aria-label="Email" title="Email"><Icon name="mail" size={20} /></a>
          <a className="icon-link" href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
            <GitHubIcon />
          </a>
          <a className="icon-link" href={links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
            <LinkedInIcon />
          </a>
          <a href={links.resume} className="resume-link" download
            title={locale === "en" ? "Download résumé (PDF)" : "Télécharger le CV en anglais (PDF)"}>
            {locale === "en" ? "Résumé" : "CV"} <Icon name="download" size={15} />
          </a>
        </nav>
      </header>

      <div className="intro">
        {locale === "en" ? (
          <>
            <p>
              I study software engineering at <a href={links.epitech} target="_blank" rel="noreferrer">Epitech</a> in Paris.
              This year, I’m on exchange at <a href="#education">Beijing Jiaotong University</a>.
            </p>
            <p>
              In 2021, I started writing custom trading indicators in C++ and Pine Script
              for freelance clients. Now I lead development at {dexera}, where we’re building
              a workspace to design and run trading strategies on-chain.
            </p>
            <p>
              Before that, I co-founded {zenask}. We built AI sales agents for coaches and
              bootstrapped the company to $50K in six months.
            </p>
          </>
        ) : (
          <>
            <p>
              J’étudie l’informatique à <a href={links.epitech} target="_blank" rel="noreferrer">Epitech</a>, à Paris.
              Cette année, je suis en échange à{" "}
              <a href="#education">Beijing Jiaotong University</a>.
            </p>
            <p>
              En 2021, j’ai commencé à créer des indicateurs de trading sur mesure
              en C++ et Pine Script pour mes clients en freelance. Aujourd’hui, je pilote le
              développement de {dexera}, une plateforme pour concevoir et
              exécuter des stratégies de trading on-chain.
            </p>
            <p>
              Auparavant, j’ai cofondé {zenask}. Nous avons créé des agents commerciaux IA pour
              les coachs et atteint 50 000 $ en six mois sans lever de fonds.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

function Stack({ locale }: { locale: Locale }) {
  return (
    <section id="stack" aria-labelledby="stack-title">
      <div className="section-heading">
        <h2 id="stack-title">{locale === "en" ? "Stack" : "Compétences"}</h2>
      </div>
      <dl>
        {stack.map((group) => (
          <div key={group.en}>
            <dt>{group[locale]}</dt><dd>{group.items}</dd>
          </div>
        ))}
        <div>
          <dt>{locale === "en" ? "AI" : "IA"}</dt>
          <dd>{locale === "en"
            ? "LLM agents, multi-model routing, RAG, MCP, evaluation"
            : "Agents IA, routage multi-modèles, RAG, MCP, évaluation"}</dd>
        </div>
      </dl>
    </section>
  );
}

function Contact({ locale }: { locale: Locale }) {
  return (
    <footer id="contact" aria-labelledby="contact-title">
      <div className="section-heading">
        <h2 id="contact-title">Contact</h2>
        <a className="text-link" href="#top">
          {locale === "en" ? "Back to top" : "Haut de page"} <Icon name="up" size={14} />
        </a>
      </div>
      <p>
        {locale === "en"
          ? "I speak French and English, and I’m learning Mandarin."
          : "Je parle français et anglais, et j’apprends le mandarin."}
      </p>
      <div className="contact-links">
        <ContactEmail locale={locale} />
        <a href={links.github} target="_blank" rel="noreferrer">GitHub <Icon name="arrow" size={14} /></a>
        <a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn <Icon name="arrow" size={14} /></a>
      </div>
    </footer>
  );
}

export function Portfolio({ locale }: { locale: Locale }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema).replace(/</g, "\\u003c") }}
      />
      <div className="document-shell" id="top">
        <div className="page-controls">
          <SectionIndex locale={locale} />
          <nav aria-label={locale === "en" ? "Language" : "Langue"} className="languages">
            <Link href={paths.en} hrefLang="en" lang="en" aria-current={locale === "en" ? "page" : undefined}>EN</Link>
            <Link href={paths.fr} hrefLang="fr" lang="fr" aria-current={locale === "fr" ? "page" : undefined}>FR</Link>
          </nav>
          <ThemeToggle locale={locale} />
        </div>
        <main>
          <About locale={locale} />
          <Experience locale={locale} />
          <ProjectShowcase projects={projects} locale={locale} />
          <Education locale={locale} />
          <Stack locale={locale} />
        </main>
        <Contact locale={locale} />
        <CityClock locale={locale} />
      </div>
    </>
  );
}
