/* eslint-disable react-refresh/only-export-components -- runs in the build only, there is nothing to refresh */
import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import App from "./App.tsx";
import { notes } from "./data/NotesData.ts";
import { projectsData } from "./data/ProjectsData.ts";
import { DEFAULT_IMAGE, NOT_FOUND_META, noteMeta, type PageMeta, projectMeta, SITE_URL, staticPages } from "./utils/PageMeta.ts";

/*
 * Used only by the build (scripts/prerender.mjs and scripts/og-images.mjs), never sent to the browser.
 */

export { DEFAULT_IMAGE, NOT_FOUND_META, SITE_URL, notes, projectsData };

/** every page of the site, incl. one per project and per note */
export const pages: PageMeta[] = [...staticPages, ...projectsData.map(projectMeta), ...notes.map(noteMeta)];

/** the finished HTML of the page at `path` (waits for the page's code, which is loaded on demand) */
export async function render(path: string): Promise<string> {
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter location={path}>
        <App />
      </StaticRouter>
    </StrictMode>,
    {
      // keep everything in place: React would otherwise move big sections to the end of the file and add inline
      // scripts to put them back, which the Content-Security-Policy blocks
      progressiveChunkSize: Number.POSITIVE_INFINITY,
      onError: (error: unknown) => { throw error; },
    },
  );
  return new Response(prelude).text();
}
