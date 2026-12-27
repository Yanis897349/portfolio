import Image from "next/image";

import { ContactEmail } from "@/components/contact-email";
import { Questions } from "@/components/questions";
import { Education, Experience } from "@/components/history";
import { GitHubIcon, Icon, LinkedInIcon, PaperPlane, Sparkles } from "@/components/icons";
import { Introduction } from "@/components/introduction";
import { ProjectShowcase } from "@/components/project-showcase";
import { PageControls } from "@/components/section-index";
import { certification, education, links, profile, projects, skills, type Locale } from "@/lib/content";
import { siteUrl } from "@/lib/site";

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
  knowsAbout: skills,
  knowsLanguage: ["fr", "en", "zh"],
};

function About({ locale }: { locale: Locale }) {
  return (
    <section id="about" aria-labelledby="profile-name">
      <header className="masthead">
        <div className="identity">
          <h1 id="profile-name">
            <a href="#top">
              <Image className="avatar" src="/images/avatar.jpg" width={56} height={56} loading="eager" alt="" />
              <span>{profile.name}</span>
              <Sparkles />
            </a>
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
            {locale === "en" ? "Résumé" : "CV"} <Icon name="download" size={14} />
          </a>
        </nav>
      </header>

      <Introduction locale={locale} />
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
      <div className="skyline" aria-hidden="true">
        <Image src="/images/paris.png" width={1260} height={420} unoptimized alt="" />
        <Image src="/images/beijing.png" width={1260} height={420} unoptimized alt="" />
        <svg className="flight-path" viewBox="0 0 608 136" fill="none">
          <path d="M218 47C242 10 304 20 301 39C298 56 277 45 291 29C311 6 361 13 390 49"
            stroke="currentColor" strokeLinecap="round" strokeDasharray="2.5 4" />
          <g transform="translate(319 9) rotate(32 10 10)"><PaperPlane /></g>
        </svg>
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
        <PageControls locale={locale} />
        <main>
          <About locale={locale} />
          <Experience locale={locale} />
          <ProjectShowcase projects={projects} locale={locale} />
          <Education locale={locale} />
          <Questions locale={locale} />
        </main>
        <Contact locale={locale} />
      </div>
    </>
  );
}
