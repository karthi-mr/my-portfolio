import type { ReactElement, ReactNode } from "react";
import { FileDown, Printer } from "lucide-react";
import { Link } from "react-router-dom";
import SectionHeader from "../components/SectionHeader.tsx";
import { type CertificateData, certificatesData } from "../data/CertificatesData.ts";
import { CONTACT } from "../data/ContactData.ts";
import { type EducationData, educationData } from "../data/EducationData.ts";
import { type ExperienceDataInput, experienceData } from "../data/ExperienceData.ts";
import { type ProjectDataInput, projectsData } from "../data/ProjectsData.ts";
import { RESUME } from "../data/ResumeData.ts";
import { type SkillCardType, skills } from "../data/SkillsData.ts";
import { formatIssued, issuedSortKey } from "../utils/DateUtils.ts";
import { SITE_URL } from "../utils/PageMeta.ts";
import { projectPath } from "../utils/ProjectUtils.ts";

// marked `highlight: true` in CertificatesData.ts, newest first; the rest are counted, with a link to the Certificates page
const keyCertificates: CertificateData[] = certificatesData
  .filter((certificate: CertificateData) => certificate.highlight)
  .sort((a, b) => issuedSortKey(b.issued).localeCompare(issuedSortKey(a.issued)));

const featuredProjects: ProjectDataInput[] = projectsData.filter((project: ProjectDataInput) => project.featured);

const skillGroups: [string, string[]][] = [...skills.reduce((groups, { category, name }: SkillCardType) =>
  groups.set(category, [...(groups.get(category) ?? []), name]), new Map<string, string[]>())];

const siteName: string = SITE_URL.replace("https://", "");
const linkClass: string = "underline decoration-slate-400 underline-offset-2 hover:decoration-slate-900";

/** "XXX" is the placeholder in ExperienceData.ts for a company that is not filled in yet: leave it out */
function companyLine({ companyName, location }: ExperienceDataInput): string {
  return [companyName === "XXX" ? "" : companyName, location].filter(Boolean).join(", ");
}

/** the first sentence is enough here; the project's page has the rest */
function firstSentence(text: string): string {
  return text.match(/^.*?[.!?](?=\s|$)/s)?.[0] ?? text;
}

function Section({ title, children }: { title: string; children: ReactNode }): ReactElement {
  return (
    <section className="mt-6">
      <h3 className="border-b border-slate-300 pb-1 font-display text-sm font-bold uppercase tracking-wider text-indigo-800 break-after-avoid">
        {title}
      </h3>
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </section>
  );
}

/** title on the left, period on the right (below the title on phones) */
function Entry({ title, detail, period, children }: { title: string; detail?: string; period: string; children?: ReactNode }): ReactElement {
  return (
    <div className="break-inside-avoid">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 print:flex-row print:items-baseline print:justify-between print:gap-4">
        <p>
          <span className="font-semibold text-slate-950">{title}</span>
          {detail && <span> · {detail}</span>}
        </p>
        <p className="shrink-0 text-slate-600 tabular-nums">{period}</p>
      </div>
      {children}
    </div>
  );
}

/** Résumé made from the site's own data. It is always a white sheet, so what is printed is what is shown. */
function Resume(): ReactElement {
  return (
    <section className="grow flex flex-col items-center gap-10 print:block">
      <SectionHeader title="Résumé" subtitle="Always up to date with this site" className="print:hidden" />

      <div className="flex flex-wrap justify-center gap-3 print:hidden">
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <Printer aria-hidden="true" size={18} />
          Print or save as PDF
        </button>
        <a href={CONTACT.resume} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
          <FileDown aria-hidden="true" size={18} />
          Résumé on Google Drive
        </a>
      </div>

      <article
        aria-label="Résumé of Karthi"
        className="w-full max-w-[52rem] rounded-2xl bg-white p-6 text-sm leading-relaxed text-slate-700 shadow-2xl ring-1 ring-slate-900/10
        sm:p-12 print:max-w-none print:rounded-none print:p-0 print:text-[10pt] print:leading-snug print:shadow-none print:ring-0"
      >
        <header>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-950">{CONTACT.name}</h2>
          <p className="mt-1 font-semibold text-indigo-800">{RESUME.headline}</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            {[
              [`mailto:${CONTACT.email}`, CONTACT.email],
              [CONTACT.phoneLink, CONTACT.phoneDisplay],
              [SITE_URL, siteName],
              [CONTACT.linkedin, CONTACT.linkedin.replace("https://www.", "")],
              [CONTACT.github, CONTACT.github.replace("https://", "")],
            ].map(([href, label]) => (
              <li key={href}><a href={href} className={linkClass}>{label}</a></li>
            ))}
          </ul>
        </header>

        <Section title="Summary">
          <p>{RESUME.summary}</p>
        </Section>

        <Section title="Experience">
          {experienceData.map((experience: ExperienceDataInput) => experience.isBreak ? (
            <Entry key={experience.id} title={experience.companyName} period={experience.period}>
              <p>{experience.keyPoints.join(" ")}</p>
            </Entry>
          ) : (
            <Entry key={experience.id} title={experience.position} detail={companyLine(experience)} period={experience.period}>
              {experience.keyPoints.length > 0 && (
                <ul className="mt-1 list-disc pl-5 marker:text-slate-400">
                  {experience.keyPoints.map((point: string) => <li key={point}>{point}</li>)}
                </ul>
              )}
            </Entry>
          ))}
        </Section>

        <Section title="Skills">
          <dl className="grid gap-1.5">
            {skillGroups.map(([category, names]) => (
              <div key={category} className="sm:grid sm:grid-cols-[8rem_1fr] print:grid print:grid-cols-[8rem_1fr]">
                <dt className="font-semibold text-slate-950">{category}</dt>
                <dd>{names.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="Selected projects">
          {featuredProjects.map((project: ProjectDataInput) => (
            <div key={project.projectTitle} className="break-inside-avoid">
              <p>
                <a href={SITE_URL + projectPath(project.projectTitle)} className={`font-semibold text-slate-950 ${linkClass}`}>
                  {project.projectTitle}
                </a>
              </p>
              <p>{firstSentence(project.projectDescription)}</p>
              <p className="text-slate-600">{project.techStacks.slice(0, 8).join(", ")}</p>
            </div>
          ))}
        </Section>

        <Section title="Certificates">
          <ul className="grid gap-1">
            {keyCertificates.map((certificate: CertificateData) => (
              <li key={certificate.url} className="flex justify-between gap-4 break-inside-avoid">
                <span>
                  <a href={certificate.url} target="_blank" rel="noopener noreferrer" className={linkClass}>{certificate.label}</a>
                  {" · "}{certificate.certificateProvider}
                </span>
                <span className="shrink-0 text-slate-600 tabular-nums">{formatIssued(certificate.issued)}</span>
              </li>
            ))}
          </ul>
          {certificatesData.length > keyCertificates.length && (
            <p>
              {certificatesData.length - keyCertificates.length} more at{" "}
              <Link to="/certificates" className={linkClass}>{siteName}/certificates</Link>
            </p>
          )}
        </Section>

        <Section title="Education">
          {Object.values(educationData).map((education: EducationData) => (
            <Entry key={education.title} title={education.title} detail={education.name} period={education.period}>
              <p>{education.major}, {education.marks}</p>
            </Entry>
          ))}
        </Section>
      </article>
    </section>
  );
}

export default Resume;
