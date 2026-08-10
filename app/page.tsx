import { ExternalPreviewLink } from "@/components/external-preview-link";
import { SparklesText } from "@/components/magicui/sparkles-text";
import { TypedIntro } from "@/components/magicui/typing-animation";
import { ProjectShowcase } from "@/components/project-showcase";
import { experiences, links, projects } from "@/lib/content";

const productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ??
  (productionUrl ? `https://${productionUrl}` : "http://localhost:3000");

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Yanis Kernoua",
  url: siteUrl,
  email: "mailto:yanis.kernoua@epitech.eu",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Paris",
    addressCountry: "FR",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Epitech",
  },
  sameAs: [links.github, links.linkedin],
  knowsAbout: [
    "TypeScript",
    "Next.js",
    "Go",
    "Rust",
    "C++",
    "AWS",
    "Retrieval-augmented generation",
  ],
};

const experiencePreviews = {
  Creaboost: {
    url: "https://www.linkedin.com/company/creaboost/",
    domain: "linkedin.com/company/creaboost",
    title: "CreaBoost",
    category: "Software Development",
    description: "Creative performance dashboards, benchmarks, and AI insights.",
    meta: "Paris, France",
  },
  Zenask: {
    url: "https://www.linkedin.com/company/zenask/",
    domain: "linkedin.com/company/zenask",
    title: "Zenask",
    category: "Software Product",
    description: "A link-in-bio product built to work as a sales agent.",
    meta: "2 to 10 employees",
  },
} as const;

const epitechPreview = {
  url: "https://www.epitech.eu/",
  domain: "epitech.eu",
  title: "Epitech",
  category: "Computer Science School",
  description: "Project-based software engineering education.",
  meta: "Paris, France",
} as const;

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />

      <div className="document-shell" id="top">
        <header className="document-header">
          <nav aria-label="Primary navigation">
            <a className="home-link" href="#top" aria-label="yanis kernoua">
              <SparklesText>yanis kernoua</SparklesText>
            </a>
            <span aria-hidden="true">/</span>
            <a href={links.github} target="_blank" rel="noreferrer">github</a>
            <span aria-hidden="true">/</span>
            <a href={links.linkedin} target="_blank" rel="noreferrer">linkedin</a>
            <span aria-hidden="true">/</span>
            <a href={links.resume} download>resume</a>
          </nav>
        </header>

        <main>
          <section className="intro" aria-labelledby="intro-title">
            <TypedIntro headingId="intro-title" />
          </section>

          <ProjectShowcase projects={projects} />

          <section className="simple-section" aria-labelledby="experience-title">
            <h2 id="experience-title">experience</h2>
            <ol className="experience-list">
              {experiences.map((experience) => (
                <li className="experience-item" key={`${experience.company}-${experience.period}`}>
                  <p className="experience-line">
                    <strong>
                      {experience.company in experiencePreviews ? (
                        <ExternalPreviewLink
                          {...experiencePreviews[
                            experience.company as keyof typeof experiencePreviews
                          ]}
                        >
                          {experience.company}
                        </ExternalPreviewLink>
                      ) : (
                        experience.company
                      )}
                    </strong>
                    <span aria-hidden="true"> / </span>
                    {experience.role}
                    <span aria-hidden="true"> / </span>
                    <time>{experience.period}</time>
                  </p>
                  <p className="experience-description">{experience.description}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="details-grid" aria-label="Education and capabilities">
            <div>
              <h2>education</h2>
              <p>
                <strong>
                  <ExternalPreviewLink {...epitechPreview}>Epitech</ExternalPreviewLink>
                </strong>{" "}
                / Software Engineering Expert / 2023 - 2028
              </p>
              <p><strong>AWS</strong> / Solutions Architect Associate / 2025</p>
            </div>
            <div>
              <h2>uses</h2>
              <p>
                TypeScript, React, Next.js, Node.js, Go, Rust, C/C++, Python, SQL,
                Docker, AWS, and RAG systems.
              </p>
            </div>
          </section>
        </main>

        <footer className="document-footer">
          <a href={links.email}>email</a>
          <span aria-hidden="true">/</span>
          <a href={links.github} target="_blank" rel="noreferrer">github</a>
          <span aria-hidden="true">/</span>
          <a href="#top">top</a>
        </footer>
      </div>
    </>
  );
}
