// Makes the link-preview image (1200×630 JPG) of every project and note in public/og/, and the general one
// (public/og-image.jpg).
// Run it after adding a project or note, or after changing a title or first screenshot, and commit the images.
// Usage: npm run og-images   (builds first; uses your installed Google Chrome)
import { mkdir, readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const { SITE_URL, notes, projectsData, pages } = await import(pathToFileURL("dist-ssr/entry-server.js").href);

const dataUrl = async (file, type) => `data:${type};base64,${(await readFile(file)).toString("base64")}`;
const font = await dataUrl("node_modules/@fontsource-variable/funnel-display/files/funnel-display-latin-wght-normal.woff2", "font/woff2");
const escapeHtml = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** local screenshots are read from public/, the others from GitHub's raw file address */
function screenshotUrl(link) {
  if (link.startsWith("/")) return dataUrl(`public${link}`, link.endsWith(".svg") ? "image/svg+xml" : "image/webp");
  return link.replace(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+?)(\?raw=true)?$/, "https://raw.githubusercontent.com/$1/$2/$3");
}

function card({ label, title, subtitle, screenshot }) {
  return `<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: Funnel; src: url(${font}) format("woff2"); font-weight: 300 800; }
    * { margin: 0; box-sizing: border-box; }
    body { width: 1200px; height: 630px; overflow: hidden; position: relative; color: #fff; font-family: Funnel; background: #2a2af5; }
    .text { position: absolute; left: 72px; top: 72px; bottom: 72px; width: ${screenshot ? 500 : 1000}px; display: flex; flex-direction: column; }
    .label { font-size: 24px; font-weight: 600; color: #ffd34d; }
    h1 { margin-top: 24px; font-size: ${screenshot ? 64 : 88}px; font-weight: 800; line-height: 1.02; letter-spacing: -0.04em; text-wrap: balance; }
    p { margin-top: 22px; font-size: 28px; font-weight: 500; line-height: 1.35; }
    .site { margin-top: auto; font-size: 26px; font-weight: 700; }
    .site span { font-weight: 500; }
    img { position: absolute; left: 628px; top: 104px; height: 460px; width: 700px; object-fit: cover; object-position: left top;
      border-radius: 18px; }
    img[src^="data:image/svg"] { left: 600px; top: 147px; width: 538px; height: 336px; } /* a drawing is shown whole */
  </style><div class="text"><div class="label">${escapeHtml(label)}</div><h1>${escapeHtml(title)}</h1>
  ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ""}<div class="site">Karthi <span>· ${SITE_URL.replace("https://", "")}</span></div></div>
  ${screenshot ? `<img src="${screenshot}">` : ""}`;
}

const cards = [
  ...await Promise.all(projectsData.map(async project => {
    const [title, subtitle] = project.projectTitle.split(" – ");
    const first = project.coverImage ?? project.projectImageLinks[0]?.projectImageLink;
    return { fullTitle: project.projectTitle, label: project.category ?? "Project", title, subtitle, screenshot: first && await screenshotUrl(first) };
  })),
  ...notes.map(note => ({ fullTitle: note.title, label: "Notes", title: note.title })),
];

await mkdir("public/og", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const item of cards) {
  const { image } = pages.find(({ image, title }) => image && title.startsWith(`${item.fullTitle} | `));
  await page.setContent(card(item), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  if (item.screenshot && !await page.evaluate(() => document.querySelector("img").naturalWidth)) {
    throw new Error(`${item.fullTitle}: the first screenshot could not be loaded`);
  }
  await page.screenshot({ path: `public${image}`, type: "jpeg", quality: 82 });
  console.log(`public${image}`);
}
// the general preview image, used by every other page
await page.setContent(card({ label: "Portfolio", title: "Karthi", subtitle: "Senior Data Scientist · AI/ML, Python" })
  .replace("</style>", "h1 { font-size: 300px; line-height: 0.8; margin-left: -14px; } p { font-size: 40px; margin-top: 56px; }</style>"), { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/og-image.jpg", type: "jpeg", quality: 88 });
console.log("public/og-image.jpg");
await browser.close();
