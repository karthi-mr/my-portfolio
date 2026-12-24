import type { ProjectDataInput } from "../data/ProjectsData.ts";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * URL-friendly id of a project: the part of the title before the dash
 * e.g. "Trackly – Project Management App" -> "trackly" (page: /projects/trackly)
 */
export function projectSlug(title: string): string {
  return slugify(title.split(" – ")[0]);
}

/** address of a project's own page */
export function projectPath(title: string): string {
  return `/projects/${projectSlug(title)}`;
}

/** old share links used the whole title: /projects?project=trackly-project-management-app */
export function findProjectByOldSlug(projects: ProjectDataInput[], slug: string): ProjectDataInput | undefined {
  return projects.find(({ projectTitle }) => slugify(projectTitle) === slug || projectSlug(projectTitle) === slug);
}
