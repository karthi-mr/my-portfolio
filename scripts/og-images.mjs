// Makes the link-preview image (1200×630 JPG) of every project and note in public/og/.
// Run it after adding a project or note, or after changing a title or first screenshot, and commit the images.
// Usage: npm run og-images   (builds first; uses your installed Google Chrome)
import { mkdir, readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const { SITE_URL, notes, projectsData, pages } = await import(pathToFileURL("dist-ssr/entry-server.js").href);

const dataUrl = async (file, type) => `data:${type};base64,${(await readFile(file)).toString("base64")}`;
const font = await dataUrl("node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2", "font/woff2");
const escapeHtml = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** local screenshots are read from public/, the others from GitHub's raw file address */
function screenshotUrl(link) {
  if (link.startsWith("/")) return dataUrl(`public${link}`, "image/webp");
  return link.replace(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+?)(\?raw=true)?$/, "https://raw.githubusercontent.com/$1/$2/$3");
}

function card({ label, title, subtitle, screenshot }) {
  return `<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: Jakarta; src: url(${font}) format("woff2"); font-weight: 200 800; }
    * { margin: 0; box-sizing: border-box; }
    body { width: 1200px; height: 630px; overflow: hidden; position: relative; color: #e8ebf4; font-family: Jakarta;
      background: radial-gradient(700px 500px at 0 0, #312e81aa, transparent), radial-gradient(700px 500px at 100% 100%, #155e75aa, transparent), #070a13; }
    .text { position: absolute; left: 72px; top: 72px; bottom: 72px; width: ${screenshot ? 500 : 1000}px; display: flex; flex-direction: column; }
    .label { font-size: 24px; font-weight: 600; color: #a5b4fc; }
    h1 { margin-top: 24px; font-size: ${screenshot ? 56 : 68}px; font-weight: 800; line-height: 1.12; letter-spacing: -0.02em; text-wrap: balance; }
    p { margin-top: 22px; font-size: 28px; font-weight: 500; line-height: 1.4; color: #a9b3c7; }
    .site { margin-top: auto; font-size: 26px; font-weight: 700; }
    .site span { color: #a9b3c7; font-weight: 500; }
    img { position: absolute; left: 628px; top: 104px; height: 460px; width: 700px; object-fit: cover; object-position: left top;
      border-radius: 18px; border: 1px solid #ffffff2e; box-shadow: 0 30px 80px #000c; }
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
await browser.close();
