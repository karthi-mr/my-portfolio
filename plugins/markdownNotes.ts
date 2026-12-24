import { Marked } from "marked";
import type { Plugin } from "vite";

const escapeHtml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const marked = new Marked({
  renderer: {
    // focusable, so wide code can be scrolled with the keyboard
    code: ({ text, lang }) => `<pre tabindex="0"${lang ? ` data-lang="${escapeHtml(lang)}"` : ""}><code>${escapeHtml(text)}</code></pre>\n`,
    // links to other sites open in a new tab
    link({ href, title, tokens }) {
      const external: string = /^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ""}${external}>${this.parser.parseInline(tokens)}</a>`;
    },
  },
});

/** the "key: value" lines between the two "---" at the top of the file */
function parseFrontMatter(source: string, file: string): { fields: Record<string, string>; body: string } {
  const match: RegExpMatchArray | null = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: must start with a "---" block that has title, date and description`);
  const fields: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const separator: number = line.indexOf(":");
    if (separator > 0) fields[line.slice(0, separator).trim()] = line.slice(separator + 1).trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return { fields, body: match[2] };
}

/**
 * Lets the site import notes (src/content/notes/*.md) as data. The Markdown is turned into HTML here, in the build,
 * so visitors don't download a Markdown library. A missing title, date or description stops the build.
 */
export function markdownNotes(): Plugin {
  let isBuild: boolean = false;
  return {
    name: "markdown-notes",
    configResolved(config) {
      isBuild = config.command === "build";
    },
    transform(source, id) {
      const file: string = id.split("?")[0];
      if (!/\/content\/notes\/[^/]+\.md$/.test(file)) return;

      const { fields, body } = parseFrontMatter(source, file);
      for (const key of ["title", "date", "description"]) {
        if (!fields[key]) throw new Error(`${file}: "${key}" is missing at the top of the note`);
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.date) || Number.isNaN(Date.parse(fields.date))) {
        throw new Error(`${file}: "date" must look like 2026-12-24`);
      }

      const slug: string = file.split("/").pop()!.replace(/\.md$/, "");
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
        throw new Error(`${file}: the file name becomes the address, so use only lowercase letters, numbers and dashes`);
      }

      // drafts are visible with `npm run dev`, but nothing of them ends up in the published site
      const isDraft: boolean = fields.draft === "true";
      const note = isDraft && isBuild ? null : {
        slug,
        title: fields.title,
        date: fields.date,
        description: fields.description,
        tags: (fields.tags ?? "").split(",").map(tag => tag.trim()).filter(Boolean),
        draft: isDraft,
        minutes: Math.max(1, Math.round(body.split(/\s+/).length / 220)),
        html: marked.parse(body) as string,
      };
      return { code: `export default ${JSON.stringify(note)};`, map: null, moduleType: "js" };
    },
  };
}
