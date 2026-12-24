// Makes the small versions (320 px wide) of the screenshots in public/projects/ that the project details show under
// the gallery, in public/projects/thumbs/. Run by `npm run og-images`; uses your installed Google Chrome.
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const FROM = "public/projects";
await mkdir(`${FROM}/thumbs`, { recursive: true });
const files = (await readdir(FROM)).filter(file => file.endsWith(".webp"));
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
for (const file of files) {
  const source = `data:image/webp;base64,${(await readFile(`${FROM}/${file}`)).toString("base64")}`;
  const small = await page.evaluate(async src => {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = Math.round(320 * image.naturalHeight / image.naturalWidth);
    const context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.75).split(",")[1];
  }, source);
  await writeFile(`${FROM}/thumbs/${file}`, Buffer.from(small, "base64"));
}
await browser.close();
console.log(`${FROM}/thumbs: ${files.length} images`);
