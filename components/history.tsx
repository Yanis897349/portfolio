import Image from "next/image";

import { ExpandRoles } from "@/components/expand-roles";
import { Icon } from "@/components/icons";
import { InteractiveList } from "@/components/interactive-list";
import { certification, education, experiences, type Locale } from "@/lib/content";

const months = {
  en: new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }),
  fr: new Intl.DateTimeFormat("fr-FR", { month: "short", year: "numeric", timeZone: "UTC" }),
};

function Period({ start, end, locale }: { start: string; end?: string; locale: Locale }) {
  const format = months[locale];
  return (
    <span className="period">
      <time dateTime={start}>{format.format(new Date(start))}</time>
      {" – "}
      {end
        ? <time dateTime={end}>{format.format(new Date(end))}</time>
        : locale === "en" ? "Present" : "Aujourd’hui"}
    </span>
  );
}

function Mark({ src }: { src?: string }) {
  return src ? (
    <Image className="organization-mark" src={src} alt="" width={40} height={40} unoptimized />
  ) : (
    <span className="organization-mark freelance-mark"><Icon name="code" size={20} /></span>
  );
}

function CompanyLink({ url, company, locale }: { url: string; company: string; locale: Locale }) {
  const host = new URL(url).hostname;
  return (
    <a href={url} target="_blank" rel="noreferrer">
      {host === "www.linkedin.com"
        ? `${company} ${locale === "en" ? "on" : "sur"} LinkedIn`
        : host}
      <Icon name="arrow" size={14} />
    </a>
  );
}

export function Experience({ locale }: { locale: Locale }) {
  return (
    <section id="experience" aria-labelledby="experience-title">
      <div className="section-heading">
        <h2 id="experience-title">{locale === "en" ? "Experience" : "Expérience"}</h2>
        <ExpandRoles locale={locale} />
      </div>
      <InteractiveList as="ol" id="roles" className="history">
        {experiences.map((job) => (
          <li key={job.company}>
            <details>
              <summary className="history-row" data-row>
                <Mark src={job.logo} />
                <span className="row-title">{job.company}</span>
                <span className="row-description">{job.role[locale]}</span>
                <Period start={job.start} end={job.end} locale={locale} />
                <Icon name="chevron" />
              </summary>
              <div className="disclosure-panel">
                <div className="role-details">
                  <p className="role-meta">
                    <span>{job.location[locale]}</span>
                    {job.url && <CompanyLink company={job.company} url={job.url} locale={locale} />}
                  </p>
                  <p>{job.description[locale]}</p>
                </div>
              </div>
            </details>
          </li>
        ))}
      </InteractiveList>
    </section>
  );
}

export function Education({ locale }: { locale: Locale }) {
  return (
    <section id="education" aria-labelledby="education-title">
      <div className="section-heading">
        <h2 id="education-title">
          {locale === "en" ? "Education & certification" : "Formation et certification"}
        </h2>
      </div>
      <InteractiveList className="history">
        {education.map(({ school, program, logo, start, end, url }) => (
          <li key={school}>
            <a href={url} target="_blank" rel="noreferrer" className="history-row" data-row>
              <Mark src={logo} />
              <span className="row-title">{school}</span>
              <span className="row-description">{program[locale]}</span>
              <Period start={start} end={end} locale={locale} />
              <Icon name="arrow" />
            </a>
          </li>
        ))}
        <li>
          <a href={certification.url} className="history-row" target="_blank" rel="noreferrer" data-row>
            <Mark src={certification.logo} />
            <span className="row-title">{certification.name}</span>
            <span className="row-description">{certification.issuer}</span>
            <Period start={certification.issued} end={certification.expires} locale={locale} />
            <Icon name="arrow" />
          </a>
        </li>
      </InteractiveList>
    </section>
  );
}
