import type { ProjectDataInput } from "../data/ProjectsData.ts";
import type { Note } from "../data/NotesData.ts";
import { projectPath } from "./ProjectUtils.ts";

/*
 * Title and description of every page. Used twice: by the build, which writes them into each page's HTML file
 * (search engines and link previews read that), and in the browser, when the visitor moves between pages.
 */

export type PageMeta = {
  /** address without the domain, e.g. "/about" */
  path: string;
  title: string;
  description: string;
  /** link-preview image in public/, e.g. "/og/trackly.jpg" (default: the site's own image) */
  image?: string;
  type?: "website" | "article";
};

export const SITE_URL: string = "https://karthi-22.web.app";
const SITE_NAME: string = "Karthi";
export const DEFAULT_IMAGE: string = "/og-image.jpg";

const HOME: PageMeta = {
  path: "/home",
  title: "Karthi – Senior Data Scientist | AI/ML, NLP, Python",
  description: "Karthi – Senior Data Scientist working on AI/ML and NLP, with 4+ years across QA and test automation, data analysis, and Java and Python engineering.",
};

export const staticPages: PageMeta[] = [
  HOME,
  {
    path: "/about",
    title: `About Me | ${SITE_NAME}`,
    description: "From QA at Zoho and data analysis at AquilaTest to Senior Data Scientist: who Karthi is, what he brings to a team, and his education.",
  },
  {
    path: "/projects",
    title: `Projects | ${SITE_NAME}`,
    description: "AI/ML, backend and full-stack projects by Karthi, with screenshots, tech stacks, source code and live demos.",
  },
  {
    path: "/experience",
    title: `Experience | ${SITE_NAME}`,
    description: "Karthi's work experience: Senior Data Scientist, automation and backend developer at AquilaTest, and QA engineer at Zoho Corporation.",
  },
  {
    path: "/skills",
    title: `Skills & Technologies | ${SITE_NAME}`,
    description: "Languages, frameworks and tools Karthi works with: Python, Java, Spring Boot, React, PostgreSQL, test automation, NLP and more.",
  },
  {
    path: "/certificates",
    title: `Achievements & Certifications | ${SITE_NAME}`,
    description: "Karthi's certificates in AI, Python, Java, cloud and web development, each with a link to verify it.",
  },
  {
    path: "/notes",
    title: `Notes | ${SITE_NAME}`,
    description: "Short write-ups by Karthi on data science, AI/ML and building software.",
  },
  {
    path: "/resume",
    title: `Résumé | ${SITE_NAME}`,
    description: "Karthi's résumé: experience, skills, projects, certificates and education. Print it or save it as a PDF.",
  },
  {
    path: "/contact",
    title: `Contact Me | ${SITE_NAME}`,
    description: "Get in touch with Karthi by email, LinkedIn, WhatsApp, phone or the contact form.",
  },
];

export const NOT_FOUND_META: Pick<PageMeta, "title" | "description"> = {
  title: `Page not found | ${SITE_NAME}`,
  description: "This page does not exist.",
};

/** shortens text to at most `max` characters, at the end of a word */
function shorten(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/[\s,;:.–-]+\S*$/, "")}…`;
}

/** link-preview image of a page: made by `npm run og-images`, saved as public/og/<last part of the address>.jpg */
function ogImagePath(path: string): string {
  return `/og/${path.split("/").pop()}.jpg`;
}

export function projectMeta(project: ProjectDataInput): PageMeta {
  const path: string = projectPath(project.projectTitle);
  return {
    path,
    title: `${project.projectTitle} | Projects | ${SITE_NAME}`,
    description: shorten(project.projectDescription, 200),
    image: ogImagePath(path),
  };
}

export function noteMeta(note: Note): PageMeta {
  const path: string = `/notes/${note.slug}`;
  return {
    path,
    title: `${note.title} | Notes | ${SITE_NAME}`,
    description: note.description,
    image: ogImagePath(path),
    type: "article",
  };
}

function setAttribute(selector: string, name: string, value: string): void {
  document.querySelector(selector)?.setAttribute(name, value);
}

/** Updates the tab title, description and address tags in the browser. `null` = "Page not found" (hidden from search engines). */
export function applyPageMeta(meta: PageMeta | null): void {
  const { title, description } = meta ?? NOT_FOUND_META;
  const url: string = SITE_URL + (meta?.path ?? window.location.pathname);

  document.title = title;
  setAttribute('meta[name="description"]', "content", description);
  setAttribute('link[rel="canonical"]', "href", url);
  setAttribute('meta[property="og:url"]', "content", url);
  setAttribute('meta[property="og:title"]', "content", title);
  setAttribute('meta[property="og:description"]', "content", description);

  const robots: HTMLMetaElement | null = document.querySelector('meta[name="robots"]');
  if (meta) {
    robots?.remove();
  } else if (!robots) {
    const tag: HTMLMetaElement = document.createElement("meta");
    tag.name = "robots";
    tag.content = "noindex";
    document.head.appendChild(tag);
  }
}
