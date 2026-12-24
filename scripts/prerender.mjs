// Last step of `npm run build`: writes one finished HTML file per page into dist/ (about.html, projects/trackly.html, …),
// each with its own title, description and link-preview image, plus 404.html and sitemap.xml.
// Search engines and link previews (LinkedIn, WhatsApp, …) read these files without running any JavaScript.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const DIST = "dist";
const { DEFAULT_IMAGE, NOT_FOUND_META, SITE_URL, pages, render } = await import(pathToFileURL("dist-ssr/entry-server.js").href);

const template = await readFile(join(DIST, "index.html"), "utf8");
const manifest = JSON.parse(await readFile(join(DIST, ".vite/manifest.json"), "utf8"));
const csp = JSON.parse(await readFile("firebase.json", "utf8")).hosting.headers
  .flatMap(rule => rule.headers).find(header => header.key === "Content-Security-Policy").value;

const escapeHtml = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** replaces exactly one match, so a changed index.html stops the build instead of leaving old tags behind */
function replaceOne(html, pattern, replacement) {
  const count = html.match(new RegExp(pattern.source, "g"))?.length ?? 0;
  if (count !== 1) throw new Error(`prerender: expected one ${pattern} in index.html, found ${count}`);
  return html.replace(pattern, () => replacement);
}

const setMeta = (html, attribute, name, content) =>
  replaceOne(html, new RegExp(`<meta ${attribute}="${name}" content="[^"]*" ?/?>`), `<meta ${attribute}="${name}" content="${escapeHtml(content)}" />`);

/** code file of the page (and what it imports), so the browser downloads them right away */
function pageCode(path) {
  const section = path.split("/")[1];
  const file = path.startsWith("/notes/") ? "NotePage" : section === "404" ? "NotFound" : section[0].toUpperCase() + section.slice(1);
  const found = new Set();
  (function add(key) {
    const chunk = manifest[key];
    if (!chunk) throw new Error(`prerender: ${key} is not in the build manifest (page ${path})`);
    if (found.has(chunk.file)) return;
    found.add(chunk.file);
    chunk.imports?.forEach(add);
  })(`src/pages/${file}.tsx`);
  return [...found].filter(name => !template.includes(name));
}

function buildPage(content, { path, title, description, image, type = "website" }, notFound = false) {
  const url = SITE_URL + path;
  let html = replaceOne(template, /<div id="root"><\/div>/, `<div id="root"${notFound ? "" : ` data-path="${path}"`}>${content}</div>`);
  html = replaceOne(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = setMeta(html, "name", "description", description);
  // the home page keeps the shorter preview text from index.html
  if (path !== "/home") {
    for (const [attribute, prefix] of [["property", "og"], ["name", "twitter"]]) {
      html = setMeta(html, attribute, `${prefix}:title`, title);
      html = setMeta(html, attribute, `${prefix}:description`, description);
    }
  }
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:type", type);
  html = replaceOne(html, /<link rel="canonical" href="[^"]*" ?\/?>/, notFound ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`);

  if (image && existsSync(join(DIST, image))) {
    html = setMeta(html, "property", "og:image", SITE_URL + image);
    html = setMeta(html, "name", "twitter:image", SITE_URL + image);
    html = setMeta(html, "property", "og:image:alt", title);
  } else if (image) {
    console.warn(`  no preview image for ${path} yet, using ${DEFAULT_IMAGE} (make one with "npm run og-images")`);
  }

  const preloads = pageCode(path).map(file => `<link rel="modulepreload" crossorigin href="/${file}">`).join("");
  html = replaceOne(html, /<\/head>/, `${preloads}</head>`);

  for (const [, code] of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) {
    if (!csp.includes(createHash("sha256").update(code).digest("base64"))) {
      throw new Error(`prerender: ${path} contains an inline script that the Content-Security-Policy blocks: ${code.slice(0, 80)}`);
    }
  }
  return html;
}

async function save(path, html) {
  const file = join(DIST, `${path}.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

const paths = pages.map(page => page.path);
const duplicate = paths.find((path, index) => paths.indexOf(path) !== index);
if (duplicate) throw new Error(`prerender: two pages have the address ${duplicate} (give one of them another title)`);

for (const page of pages) {
  await save(page.path, buildPage(await render(page.path), page));
}
await save("/404", buildPage(await render("/404"), { path: "/404", ...NOT_FOUND_META }, true));

await writeFile(join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${SITE_URL}${path}</loc></url>`).join("\n")}
</urlset>
`);

await rm(join(DIST, ".vite"), { recursive: true });
console.log(`✓ ${pages.length} pages pre-rendered, plus 404.html and sitemap.xml`);
