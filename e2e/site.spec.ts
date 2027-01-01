import { expect, type Locator, type Page, test } from "@playwright/test";

const PAGES: { path: string; heading: RegExp }[] = [
  { path: "/home", heading: /Karthi, Senior Data Scientist/ },
  { path: "/about", heading: /About Me/ },
  { path: "/projects", heading: /Projects/ },
  { path: "/experience", heading: /Experience/ },
  { path: "/skills", heading: /^Skills$/ },
  { path: "/certificates", heading: /^Certificates$/ },
  { path: "/contact", heading: /^Contact$/ },
  { path: "/notes", heading: /Notes/ },
  { path: "/notes/link-previews-for-react-sites", heading: /Why links to a React site/ },
  { path: "/resume", heading: /Résumé/ },
];

/** "Showing 12 of 25" -> 12 */
async function shownCount(page: Page): Promise<number> {
  const text: string = await page.getByText(/^Showing \d+ of \d+$/).innerText();
  return Number(text.match(/Showing (\d+)/)![1]);
}

/** every card in the results grid is fully visible (guards the "cards stay invisible after clearing" bug) */
async function expectAllCardsVisible(cards: Locator, expected: number): Promise<void> {
  await expect(cards).toHaveCount(expected);
  await expect.poll(async () => cards.evaluateAll(cards =>
    cards.filter(card => Number(getComputedStyle(card).opacity) < 0.98).length)).toBe(0);
}

async function openFilter(page: Page, name: RegExp): Promise<Locator> {
  await page.getByRole("button", { name }).click();
  return page.getByRole("listbox");
}

async function search(page: Page, text: string): Promise<void> {
  await page.getByRole("searchbox").fill(text);
}

test.describe("pages", () => {
  for (const { path, heading } of PAGES) {
    test(`${path} renders without errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: heading }).first()).toBeVisible();
      expect(errors).toEqual([]);
    });
  }

  test("the site root opens the home page", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/home$/);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test("unknown URLs show a 'Page not found' page that search engines skip", async ({ page }) => {
    const response = await page.goto("/does-not-exist");
    expect(response!.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(page).toHaveURL(/\/does-not-exist$/);
    await expect(page).toHaveTitle("Page not found | Karthi");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");

    // links lead back into the site, and the noindex tag goes away again
    await page.getByRole("navigation", { name: "All pages" }).getByRole("link", { name: "Projects" }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole("heading", { level: 1, name: /Projects/ })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test("a trailing slash still opens the page", async ({ page }) => {
    await page.goto("/about/");
    await expect(page.getByRole("heading", { level: 1, name: /About Me/ })).toBeVisible();
    await expect(page).toHaveTitle("About Me | Karthi");
  });

  for (const path of ["/projects/no-such-project", "/notes/no-such-note"]) {
    test(`${path} is a 404 without errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      expect((await page.goto(path))!.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
      expect(errors).toEqual([]);
    });
  }

  test("each page has its own browser-tab title", async ({ page }) => {
    await page.goto("/skills");
    await expect(page).toHaveTitle("Skills & Technologies | Karthi");
  });
});

/* What Google, LinkedIn and WhatsApp get: the HTML as sent, without running any JavaScript */
test.describe("pre-rendered pages", () => {
  const meta = (html: string, name: string): string | undefined =>
    html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1];

  test("every page in the sitemap has its own title, description, address and content", async ({ request }) => {
    const sitemap: string = await (await request.get("/sitemap.xml")).text();
    const urls: string[] = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    expect(urls.length).toBeGreaterThan(20);

    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const url of urls) {
      const response = await request.get(new URL(url).pathname, { maxRedirects: 0 });
      expect(response.status(), url).toBe(200);
      const html: string = await response.text();
      titles.add(html.match(/<title>([^<]+)<\/title>/)![1]);
      descriptions.add(meta(html, "description")!);
      expect(html).toContain(`<link rel="canonical" href="${url}"`);
      expect(meta(html, "og:url")).toBe(url);
      expect(html, url).toContain("<h1");
    }
    expect(titles.size).toBe(urls.length);
    expect(descriptions.size).toBe(urls.length);
  });

  test("a project link previews with that project's name and image", async ({ request }) => {
    const html: string = await (await request.get("/projects/trackly")).text();
    expect(meta(html, "og:title")).toContain("Trackly");
    expect(meta(html, "og:image")).toBe("https://karthi-22.web.app/og/trackly.jpg");
    const image = await request.get("/og/trackly.jpg");
    expect(image.headers()["content-type"]).toContain("image/jpeg");
  });

  test("pages can be read with JavaScript turned off", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/experience");
    const role = page.getByText("Senior Data Scientist").first();
    await expect(role).toBeVisible();
    expect(await page.locator("main ol > li").first().evaluate(item => getComputedStyle(item).opacity)).toBe("1");
    await context.close();
  });
});

test.describe("résumé & notes", () => {
  test("résumé: built from the site's data and prints without the site around it", async ({ page }) => {
    await page.goto("/resume");
    const sheet = page.getByRole("article", { name: "Résumé of Karthi" });
    await expect(sheet.getByRole("heading", { level: 3 })).toHaveText(
      ["Summary", "Experience", "Skills", "Selected projects", "Certificates", "Education"]);
    await expect(sheet).not.toContainText("XXX"); // placeholder company name

    await page.evaluate(() => { window.print = () => { document.body.dataset.printed = "yes"; }; });
    await page.getByRole("button", { name: "Print or save as PDF" }).click();
    await expect(page.locator("body")).toHaveAttribute("data-printed", "yes");

    await page.emulateMedia({ media: "print" });
    await expect(sheet).toBeVisible();
    await expect(page.locator("header.fixed")).toBeHidden();
    await expect(page.locator("footer")).toBeHidden();
    await expect(page.getByRole("button", { name: "Print or save as PDF" })).toBeHidden();
  });

  test("Home links to the résumé", async ({ page }) => {
    await page.goto("/home");
    await page.locator("main").getByRole("link", { name: "View résumé" }).click();
    await expect(page).toHaveURL(/\/resume$/);
  });

  test("notes: the list opens a note, and the note leads back", async ({ page }) => {
    await page.goto("/notes");
    await page.getByRole("link", { name: /Why links to a React site/ }).click();
    await expect(page).toHaveURL(/\/notes\/link-previews-for-react-sites$/);
    await expect(page).toHaveTitle(/^Why links to a React site .* \| Notes \| Karthi$/);
    await page.getByRole("link", { name: "All notes" }).click();
    await expect(page).toHaveURL(/\/notes$/);
  });
});

test.describe("theme", () => {
  test("toggle cycles System -> Light -> Dark and remembers the choice", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/home");
    const html = page.locator("html");
    await expect(html).toHaveClass(/dark/);

    const toggle = page.getByRole("button", { name: /theme/i });
    await toggle.click();
    await expect(html).toHaveClass(/light/);
    await page.reload();
    await expect(html).toHaveClass(/light/);

    await page.getByRole("button", { name: /theme/i }).click();
    await expect(html).toHaveClass(/dark/);
    await page.getByRole("button", { name: /theme/i }).click(); // back to System
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();
  });
});

test.describe("skills & certificates filters", () => {
  test("skills: category filter, search, and clearing brings every card back", async ({ page }) => {
    await page.goto("/skills");
    // cards of every category group
    const grid = page.locator("main .grid > div");
    const total: number = await shownCount(page);
    await expectAllCardsVisible(grid, total);

    await search(page, "java");
    await expect.poll(() => shownCount(page)).toBeLessThan(total);
    await search(page, "");
    await expectAllCardsVisible(grid, total);

    const list = await openFilter(page, /Category/);
    await list.getByRole("option").first().click();
    await list.getByRole("option").nth(1).click();
    const filtered: number = await shownCount(page);
    expect(filtered).toBeLessThan(total);
    await page.keyboard.press("Escape"); // close the dropdown (it covers "Clear all" on small screens)
    await expect(list).toBeHidden();
    await page.getByRole("button", { name: "Clear all" }).click();
    await expectAllCardsVisible(grid, total);
  });

  test("skills are grouped by category, AI/ML first, and empty groups hide", async ({ page }) => {
    await page.goto("/skills");
    const headings = page.locator("main h2");
    await expect(headings.first()).toHaveText("AI/ML");
    await expect(headings.nth(1)).toHaveText("Backend");
    await search(page, "python");
    await expect(headings).toHaveText(["AI/ML"]);
  });

  test("certificates: picking two platforms shows both", async ({ page }) => {
    await page.goto("/certificates");
    const list = await openFilter(page, /Platform/);
    const counts: number[] = [];
    for (const index of [0, 1]) {
      const option = list.getByRole("option").nth(index);
      counts.push(Number(await option.locator("span").last().innerText()));
      await option.click();
    }
    await expect.poll(() => shownCount(page)).toBe(counts[0] + counts[1]);
  });

  test("no results shows a message and a way back", async ({ page }) => {
    await page.goto("/certificates");
    await search(page, "zzz-no-such-certificate");
    await expect(page.getByText("No certificates match your filters.")).toBeVisible();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect.poll(() => shownCount(page)).toBeGreaterThan(0);
  });
});

test.describe("projects", () => {
  test("projects built with an AI tool say so on the card and in the details", async ({ page }) => {
    await page.goto("/projects");
    const card = page.getByRole("article").filter({ has: page.getByRole("heading", { name: /^Trackly/ }) });
    await expect(card.getByText("Built with Claude Code", { exact: true })).toBeVisible();
    await card.getByRole("button", { name: /View details/ }).click();
    await expect(page.getByRole("dialog").getByText("Built with Claude Code", { exact: true })).toBeVisible();
  });

  test("every local project picture and clip in the data is served", async ({ request }) => {
    const data: string = await (await import("node:fs/promises")).readFile("src/data/ProjectsData.ts", "utf8");
    const paths: string[] = [...data.matchAll(/(?:projectImageLink|coverImage|clip): "(\/projects\/[^"]+)"/g)].map(m => m[1]);
    expect(paths.length).toBeGreaterThan(20);
    const types: Record<string, string> = { webp: "image/webp", svg: "image/svg+xml", mp4: "video/mp4" };
    paths.push(...paths.filter(path => path.endsWith(".webp")).map(path => path.replace("/projects/", "/projects/thumbs/")));
    for (const path of paths) {
      const res = await request.get(path);
      expect(res.headers()["content-type"], path).toContain(types[path.split(".").pop()!]);
    }
  });

  test("a missing project image is retried once, not forever", async ({ page }) => {
    let requests = 0;
    await page.route("**/projects/portfolio-home.webp", route => { requests += 1; return route.fulfill({ status: 404 }); });
    await page.goto("/projects");
    await page.getByRole("heading", { name: "Personal Portfolio" }).scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    expect(requests).toBeLessThanOrEqual(2);
  });

  test("filter by category and technology, and search", async ({ page }) => {
    await page.goto("/projects");
    const total: number = await shownCount(page);
    const list = await openFilter(page, /^Filter/);
    await expect(list.getByRole("presentation")).toHaveText(["Category", "Technology"]);

    await list.getByRole("option", { name: /Backend/ }).click();
    const backend: number = await shownCount(page);
    expect(backend).toBeGreaterThan(0);
    expect(backend).toBeLessThan(total);

    await page.keyboard.press("Escape");
    await expect(list).toBeHidden();
    await page.getByRole("button", { name: "Clear all" }).click();
    await search(page, "razorpay");
    await expect.poll(() => shownCount(page)).toBe(1);
  });

  test("featured projects come first", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.locator("main article").first()).toContainText("SkillForge");
  });

  test("clicking a card opens details; Back closes it and stays on Projects", async ({ page }) => {
    await page.goto("/projects");
    await page.locator("main article").first().locator("p").click();
    const dialog = page.locator("dialog.project-modal");
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(/\/projects\/[a-z0-9-]+$/);

    await page.goBack();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/projects$/);
  });

  test("shared project link opens that project; next/previous and Esc work", async ({ page }) => {
    await page.goto("/projects/expense-tracker");
    const dialog = page.locator("dialog.project-modal");
    await expect(dialog.getByRole("heading", { level: 2 })).toHaveText("Expense Tracker");
    await expect(page).toHaveTitle(/Expense Tracker/);

    const counter = dialog.getByText(/^Project \d+ \/ \d+$/);
    const before: string = await counter.innerText();
    await dialog.getByRole("button", { name: "Next", exact: false }).last().click();
    await expect(counter).not.toHaveText(before);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/projects$/);
  });

  test("links shared before projects had their own address still work", async ({ page }) => {
    await page.goto("/projects?project=trackly-project-management-app");
    await expect(page).toHaveURL(/\/projects\/trackly$/);
    await expect(page.locator("dialog.project-modal").getByRole("heading", { level: 2 })).toHaveText(/^Trackly/);
  });

  test("full-screen viewer: first Esc closes only the viewer", async ({ page }) => {
    await page.goto("/projects/expense-tracker");
    const dialog = page.locator("dialog.project-modal");
    await dialog.getByRole("button", { name: "View full screen" }).click();
    const viewer = page.locator("dialog.lightbox");
    await expect(viewer).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(viewer).toBeHidden();
    await expect(dialog).toBeVisible();
  });

  test("the big project cards on Home open the project", async ({ page }) => {
    await page.goto("/home");
    const built = page.getByRole("region", { name: "Things I’ve built" });
    await expect(built.getByRole("heading", { level: 3 })).toHaveText(["SkillForge", "Trackly", "Pathway"]);
    await expect(built.getByRole("link", { name: /^See all \d+ projects$/ })).toHaveAttribute("href", "/projects");
    await built.getByRole("link", { name: /Trackly/ }).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/projects\/trackly$/);
    await expect(page.locator("dialog.project-modal")).toBeVisible();
  });
});

test.describe("contact form", () => {
  async function fill(page: Page): Promise<void> {
    await page.getByPlaceholder("Full Name").fill("Test Person");
    await page.getByPlaceholder("Email Address").fill("test@example.com");
    await page.getByPlaceholder("Subject").fill("Hello");
    await page.getByPlaceholder("Your message").fill("Just testing");
  }

  test("sends once, disables the button while sending, shows success", async ({ page }) => {
    let requests = 0;
    // never contact the real EmailJS service from tests
    await page.route("**/api.emailjs.com/**", async route => {
      requests += 1;
      await new Promise(resolve => setTimeout(resolve, 800));
      await route.fulfill({ status: 200, body: "OK" });
    });
    await page.goto("/contact");
    await fill(page);
    const send = page.getByRole("button", { name: /Send Message|Sending/ });
    await send.click();
    await expect(send).toBeDisabled();
    await send.click({ force: true }); // a second click while sending must be ignored
    await expect(page.getByText("Message sent successfully!")).toBeVisible();
    expect(requests).toBe(1);
  });

  test("spam bots that fill the hidden field are ignored", async ({ page }) => {
    let requests = 0;
    await page.route("**/api.emailjs.com/**", route => { requests += 1; return route.abort(); });
    await page.goto("/contact");
    await fill(page);
    await page.locator('input[name="website"]').evaluate((input: HTMLInputElement) => { input.value = "http://spam.example"; });
    await page.getByRole("button", { name: /Send Message/ }).click();
    await expect(page.getByText("Message sent successfully!")).toBeVisible();
    expect(requests).toBe(0);
  });
});

test.describe("navigation", () => {
  test("mobile menu opens, navigates and closes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the menu button only exists on small screens");
    await page.goto("/home");
    // wait for the page content, so its own links to Projects exist too (they must not be matched)
    await expect(page.getByRole("link", { name: "See my work" })).toBeVisible();
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: "Projects", exact: true }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(menu).toBeHidden();
  });

  test("open mobile menu blocks the page behind it; Esc closes it and restores focus", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the menu button only exists on small screens");
    await page.goto("/home");
    // wait for the page content first, so the check below is about the menu, not about loading timing
    const pageLink = page.getByRole("link", { name: "See my work" });
    await expect(pageLink).toBeVisible();

    const openButton = page.getByRole("button", { name: "Open menu" });
    await openButton.click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu.getByRole("button", { name: "Close menu" })).toBeFocused();

    // the page behind the menu is inert: not focusable, not clickable, hidden from screen readers.
    // (Playwright's getByRole does not take `inert` into account, so check the attribute and focus directly.)
    for (const region of ["header", "main", "footer"]) {
      await expect(page.locator(region).first()).toHaveAttribute("inert", "");
    }
    expect(await pageLink.evaluate((link: HTMLElement) => { link.focus(); return document.activeElement === link; })).toBe(false);

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(openButton).toBeFocused();
    await expect(page.locator("main")).not.toHaveAttribute("inert", "");
    expect(await pageLink.evaluate((link: HTMLElement) => { link.focus(); return document.activeElement === link; })).toBe(true);
  });

  test("a page whose code fails to download shows a reload screen instead of a blank page", async ({ page }) => {
    await page.goto("/home");
    await page.route(/\/assets\/Skills-[^/]+\.js$/, route => route.abort());
    await page.evaluate(() => window.history.pushState({}, "", "/skills"));
    await page.evaluate(() => window.dispatchEvent(new PopStateEvent("popstate")));
    // the site reloads once to fetch the latest version; when that also fails, the reload screen appears
    await expect(page.getByRole("alert")).toContainText("This page couldn't load", { timeout: 15_000 });
    await expect(page.getByRole("button", { name: "Reload page" })).toBeVisible();
  });
});

test.describe("security headers", () => {
  test("pages are served with the security headers from firebase.json", async ({ page }) => {
    const response = await page.goto("/home");
    const headers = response!.headers();
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  });

  test("nothing on the site is blocked by the Content-Security-Policy", async ({ page }) => {
    // record every CSP violation the browser reports
    await page.addInitScript(() => {
      (window as unknown as { __cspViolations: string[] }).__cspViolations = [];
      document.addEventListener("securitypolicyviolation", (event) => {
        (window as unknown as { __cspViolations: string[] }).__cspViolations.push(`${event.violatedDirective} ${event.blockedURI}`);
      });
    });
    const violations: string[] = [];
    const collect = async () => violations.push(...await page.evaluate(() => (window as unknown as { __cspViolations: string[] }).__cspViolations));

    for (const { path } of PAGES) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      // scroll so lazy images (thumbnails, favicons) load
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); }
      });
      await page.waitForLoadState("networkidle");
      await collect();
    }

    // project with screenshots: gallery thumbnails + full-screen originals
    await page.goto("/projects/expense-tracker");
    await page.locator("dialog.project-modal").getByRole("button", { name: "View full screen" }).click();
    await page.waitForLoadState("networkidle");
    await collect();

    // the theme script must run (it is allowed by its hash)
    expect(await page.locator("html").getAttribute("class")).toMatch(/light|dark/);
    // external images actually load (GitHub screenshot thumbnail and a certificate favicon)
    await page.goto("/projects");
    await expect.poll(() => page.locator("main article img").first().evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await page.goto("/certificates");
    await expect.poll(() => page.locator("main a img").first().evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await collect();

    expect(violations).toEqual([]);
  });
});

test.describe("home, contact & guidance", () => {
  test("email copies on click; the footer has the email and profile links", async ({ page, context, browserName }) => {
    test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/contact");
    await page.getByRole("button", { name: "Copy email address" }).click();
    await expect(page.getByRole("button", { name: "Email address copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("mkarthim1998@gmail.com");
    await expect(page.getByRole("link", { name: "+91 7708006145" })).toHaveAttribute("href", "tel:+917708006145");

    const footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: "mkarthim1998@gmail.com" })).toHaveAttribute("href", "mailto:mkarthim1998@gmail.com");
    await expect(footer.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/karthi-mr");
    await expect(footer.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", "https://www.linkedin.com/in/karthi-mr");
  });

  /** how many pixels of the dots' canvas are painted */
  const painted = (page: Page): Promise<number> => page.locator(".stage canvas").evaluate((canvas: HTMLCanvasElement) => {
    const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    let count = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 0) count += 1;
    return count;
  });

  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    test(`dots: scrolling goes from the name to the jobs to the certificates (motion: ${reducedMotion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await page.goto("/home");
      const stage = page.locator(".stage");
      const scrollTo = (part: number) => stage.evaluate((element: HTMLElement, part) =>
        window.scrollTo({ top: (element.offsetHeight - window.innerHeight) * part, behavior: "instant" }), part);

      await expect(stage).toHaveAttribute("data-scene", "1");
      await expect.poll(() => painted(page)).toBeGreaterThan(5000);
      await expect(page.getByText(/made of [\d,]+ dots, one for every day/)).toBeVisible();

      await scrollTo(0.45);
      await expect(stage).toHaveAttribute("data-scene", "2");
      await expect(page.getByText(/^Zoho Corporation.*973 days$/)).toBeInViewport();
      await expect(page.getByText(/^Now.*days$/)).toBeInViewport();

      await scrollTo(0.9);
      await expect(stage).toHaveAttribute("data-scene", "3");
      await expect(page.getByText(/^2024 \d+ certificates$/)).toBeInViewport();
      await expect.poll(() => painted(page)).toBeGreaterThan(5000);
    });
  }

  test("dots: the job labels never overlap each other or leave the screen", async ({ page }) => {
    for (const width of [320, 390, 640, 768, 900, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/home");
      await expect(page.getByText(/^Now.*days$/)).toHaveCSS("left", /[1-9]/);
      const boxes = await page.locator(".scene").nth(1).locator(".dot-label").evaluateAll(labels => labels.map(label => {
        const { left, right, top, bottom, height } = label.getBoundingClientRect();
        return { left, right, top, bottom, height };
      }));
      boxes.forEach((a, i) => {
        expect(a.right, `width ${width}`).toBeLessThanOrEqual(width);
        if (width <= 900) expect(a.height, `one line at ${width}`).toBeLessThan(30); // the dots start right below
        for (const b of boxes.slice(i + 1)) {
          expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top, `width ${width}`).toBe(true);
        }
      });
    }
  });

  test("dots: a link reached with the keyboard scrolls its scene into view", async ({ page }) => {
    await page.goto("/home");
    await expect(page.getByText(/made of [\d,]+ dots/)).toBeVisible();
    await expect.poll(() => painted(page)).toBeGreaterThan(0);
    await page.getByRole("link", { name: "See the certificates" }).focus();
    await expect(page.locator(".stage")).toHaveAttribute("data-scene", "3");
  });

  test("Home: picking a skill area highlights its skills", async ({ page }) => {
    await page.goto("/home");
    const button = page.getByRole("button", { name: "Database" });
    const skill = page.getByRole("list", { name: "Skills" }).getByRole("listitem");
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(skill.filter({ hasText: "PostgreSQL" })).toHaveCSS("opacity", "1");
    await expect(skill.filter({ hasText: "Docker" })).toHaveCSS("opacity", "0.2");
    await button.click();
    await expect(skill.filter({ hasText: "Docker" })).toHaveCSS("opacity", "1");
  });

  test("each page ends with a Next card that leads through the site", async ({ page }) => {
    await page.goto("/about");
    const next = page.getByRole("navigation", { name: "Next page" }).getByRole("link");
    await expect(next).toContainText("Projects");
    await next.click();
    await expect(page).toHaveURL(/\/projects$/);

    await page.goto("/contact");
    await page.getByRole("navigation", { name: "Next page" }).getByRole("link").click();
    await expect(page).toHaveURL(/\/home$/);
  });

  test("back-to-top button appears after scrolling and scrolls up", async ({ page }) => {
    await page.goto("/certificates");
    // wait until the page content is there (otherwise there is nothing to scroll yet)
    await expect(page.locator("main .grid > div").first()).toBeVisible();
    const button = page.getByRole("button", { name: "Back to top" });
    await expect(button).toBeHidden();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(button).toBeVisible();
    await button.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
  });

  test("footer links reach every page", async ({ page }) => {
    await page.goto("/home");
    const footer = page.getByRole("navigation", { name: "Footer" });
    await expect(footer.getByRole("link")).toHaveCount(9);
    await footer.getByRole("link", { name: "Experience", exact: true }).click();
    await expect(page).toHaveURL(/\/experience$/);
  });

  test("certificates: subtitle counts them, cards say where to verify", async ({ page }) => {
    await page.goto("/certificates");
    await expect(page.getByText(/^\d+ certificates from \d+ platforms, key ones first$/)).toBeVisible();
    const card = page.getByRole("link", { name: /AWS Essential Training for Developers/ });
    await expect(card).toContainText("Verify on linkedin.com");
    await expect(card).not.toContainText("https://");
  });

  test("certificates: key ones at first, Show all reveals every match", async ({ page }) => {
    await page.goto("/certificates");
    const grid = page.locator("main .grid-cols-1").first();
    const total: number = await shownCount(page);
    await expect(grid.locator(":scope > div")).toHaveCount(8);
    await expect(grid).toContainText("SQL (Intermediate) Certificate");
    await page.getByRole("button", { name: `Show all ${total} certificates` }).click();
    await expect(grid.locator(":scope > div")).toHaveCount(total);
    await page.getByRole("button", { name: "Show fewer" }).click();
    await expect(grid.locator(":scope > div")).toHaveCount(8);
    // while filtering, the newest 12 matches
    await search(page, "linkedin");
    await expect(grid.locator(":scope > div")).toHaveCount(12);
  });

  test("contact page offers direct ways to reach me next to the form", async ({ page }) => {
    await page.goto("/contact");
    const panel = page.getByRole("complementary", { name: "Reach me directly" });
    await expect(panel.getByRole("link", { name: "mkarthim1998@gmail.com" })).toHaveAttribute("href", "mailto:mkarthim1998@gmail.com");
    await expect(panel.getByRole("button", { name: "Copy email address" })).toBeVisible();
    for (const name of [/WhatsApp/, /LinkedIn/, /GitHub/, /Phone/, /Résumé/]) {
      await expect(panel.getByRole("link", { name })).toBeVisible();
    }
    await expect(page.getByRole("heading", { name: "Send a message" })).toBeVisible();
  });

  test("experience: current role first, AquilaTest shown once with both periods", async ({ page }) => {
    await page.goto("/experience");
    const cards = page.locator("main ol > li");
    await expect(cards.first()).toContainText("Senior Data Scientist");
    await expect(cards.first()).toContainText("Current");
    await expect(page.getByRole("heading", { name: /AquilaTest/ })).toHaveCount(1);
    const periods = page.getByRole("list", { name: "Periods" });
    await expect(periods).toContainText("Full Time");
    await expect(periods).toContainText("Part Time");
  });

  test("the career breaks are on the timeline and the résumé, between the jobs", async ({ page }) => {
    await page.goto("/experience");
    const names = page.locator("main ol > li").getByRole("heading", { level: 2 });
    await expect(names).toHaveText([/Confidential company/, "Career break", /AquilaTest/, "Career break", "Zoho Corporation"]);
    await page.goto("/resume");
    await expect(page.getByRole("article")).toContainText("Career breakMar 2026 - May 2026");
    await expect(page.getByRole("article")).toContainText("Career breakMar 2023 - May 2024");
  });
});

test.describe("page animation", () => {
  const openFromFooter = (page: Page, name: string) =>
    page.locator("footer").getByRole("link", { name, exact: true }).evaluate((link: HTMLElement) => link.click());

  /** counts the animations started from here on */
  async function countAnimations(page: Page): Promise<() => Promise<number>> {
    await page.evaluate(() => {
      const state = window as unknown as { slides: number };
      state.slides = 0;
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = ((callback: () => void) => { state.slides += 1; return start(callback); }) as typeof document.startViewTransition;
    });
    return () => page.evaluate(() => (window as unknown as { slides: number }).slides);
  }

  test("another page slides in, starts at the top, and a project opens without it", async ({ page }) => {
    await page.goto("/about");
    const slides = await countAnimations(page);
    await openFromFooter(page, "Projects");
    await expect(page.getByRole("heading", { level: 1, name: "Projects" })).toBeVisible();
    await expect(page.locator("html")).not.toHaveClass(/page-slide/);
    expect(await slides()).toBe(1);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    await page.getByRole("button", { name: "View Details" }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    expect(await slides()).toBe(1);
  });

  test("quick clicks and the back button end on the right page", async ({ page }) => {
    await page.goto("/about");
    await openFromFooter(page, "Skills");
    await openFromFooter(page, "Experience");
    await openFromFooter(page, "Notes");
    await expect(page).toHaveURL(/\/notes$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Notes");
    await page.goBack();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Experience");
    await expect(page.locator("html")).not.toHaveClass(/page-slide/);
  });

  test("no animation with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/about");
    const slides = await countAnimations(page);
    await openFromFooter(page, "Skills");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Skills");
    expect(await slides()).toBe(0);
  });
});

test.describe("project clips", () => {
  const card = (page: Page) => page.locator("main article", { hasText: "Trackly – Project" });

  test("pointing at a card plays its clip, leaving stops it", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.locator("video")).toHaveCount(0);
    await card(page).scrollIntoViewIfNeeded();
    await card(page).hover();
    const video = card(page).locator("video");
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.2);
    expect(await video.evaluate((element: HTMLVideoElement) => element.muted)).toBe(true);
    await expect(video).toHaveCSS("opacity", "1");
    await page.mouse.move(2, 300);
    await expect(page.locator("video")).toHaveCount(0);
  });

  test("the big cards on Home play their clip", async ({ page }) => {
    await page.goto("/home");
    const link = page.getByRole("link", { name: /^SkillForge/ });
    await link.scrollIntoViewIfNeeded();
    await link.hover();
    await expect.poll(() => link.locator("video").evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.2);
  });

  test("the clip can be played inside the project details", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // asked for by the visitor, so it plays anyway
    await page.goto("/projects/trackly");
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator("video")).toHaveCount(0);
    await dialog.getByRole("button", { name: "Play clip" }).click();
    await expect.poll(() => dialog.locator("video").evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.2);
    await dialog.getByRole("button", { name: "Show pictures" }).click();
    await expect(dialog.locator("video")).toHaveCount(0);

    // the next project starts without a clip, and one without a clip has no button
    await dialog.getByRole("button", { name: "Play clip" }).click();
    await dialog.getByRole("navigation", { name: "More projects" }).getByRole("button").last().click();
    await expect(dialog.getByRole("heading", { name: /^Pathway/ })).toBeVisible();
    await expect(dialog.locator("video")).toHaveCount(0);
    await page.goto("/projects/todo-application-backend");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Play clip" })).toHaveCount(0);
  });

  test("opening a project does not download all its full-size screenshots", async ({ page }) => {
    const full = new Set<string>();
    page.on("request", request => { if (/\/projects\/trackly-[^/]+\.webp$/.test(request.url())) full.add(request.url()); });
    await page.goto("/projects/trackly");
    await expect(page.locator(".project-thumbs img").first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(full.size).toBeLessThanOrEqual(3); // the card behind it, the first picture and the next one
  });

  test("no clip with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/projects");
    await card(page).hover();
    await page.waitForTimeout(300);
    await expect(page.locator("video")).toHaveCount(0);
  });
});

test("the name on Home is one line that fills the width", async ({ page }) => {
  await page.goto("/home");
  await expect(page.locator(".stage")).toHaveAttribute("data-scene", "1");
  // part of the canvas (compared with its width) in which the rows and columns have more than some loose dots
  const size = () => page.locator(".stage canvas").evaluate((canvas: HTMLCanvasElement) => {
    const { width, height } = canvas;
    const { data } = canvas.getContext("2d")!.getImageData(0, 0, width, height);
    const rows: number[] = Array(height).fill(0);
    const columns: number[] = Array(width).fill(0);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > 120) { rows[y]++; columns[x]++; }
    const extent = (counts: number[]): number => {
      const used: number[] = counts.flatMap((count, i) => count > width * 0.04 ? [i] : []);
      return used.length ? (used[used.length - 1] - used[0]) / width : 0;
    };
    return { tall: extent(rows), wide: extent(columns) };
  });
  await expect.poll(async () => (await size()).wide).toBeGreaterThan(0.75);
  await page.waitForTimeout(1500); // the dots have formed the name
  expect((await size()).tall).toBeLessThan(0.3);
});

test.describe("picking a dot on Home", () => {
  /** a point on the first dots of the first job (Zoho) */
  async function firstDots(page: Page): Promise<{ x: number; y: number }> {
    await page.goto("/home");
    await expect(page.getByText(/made of [\d,]+ dots/)).toBeVisible();
    await page.evaluate(() => {
      const stage = document.querySelector<HTMLElement>(".stage")!;
      window.scrollTo({ top: (stage.offsetHeight - window.innerHeight) * 0.44, behavior: "instant" });
    });
    await expect(page.locator(".stage")).toHaveAttribute("data-scene", "2");
    await page.waitForTimeout(700); // the label has moved into place
    const label = (await page.getByText(/^Zoho Corporation.*days$/).boundingBox())!;
    // the dots are above their label on wide screens and below it on narrow ones
    return { x: label.x + 5, y: page.viewportSize()!.width > 900 ? label.y - 40 : label.y + 30 };
  }

  test("the mouse shows a day and its job", async ({ page }) => {
    const { x, y } = await firstDots(page);
    const tip = page.locator(".dot-tip");
    await expect(tip).toHaveCSS("opacity", "0");
    await page.mouse.move(x, y);
    await expect(tip).toHaveCSS("opacity", "1");
    await expect(tip).toHaveText(/^\d{1,2} Jul 2020Zoho Corporation$/);
    const box = (await tip.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    await page.mouse.move(x, 5);
    await expect(tip).toHaveCSS("opacity", "0");
  });

  test("the name shows no day, its dots only move away", async ({ page }) => {
    await page.goto("/home");
    await expect(page.locator(".stage")).toHaveAttribute("data-scene", "1");
    await page.waitForTimeout(1500); // the dots have formed the name
    const { width, height } = page.viewportSize()!;
    for (let x = 0.1; x < 0.95; x += 0.1) {
      await page.mouse.move(width * x, height * 0.35);
      await expect(page.locator(".dot-tip")).toBeEmpty();
    }
  });

  test("a tap shows it too, and it stays", async ({ page, isMobile }) => {
    test.skip(!isMobile, "touch only");
    const { x, y } = await firstDots(page);
    await page.touchscreen.tap(x, y);
    await expect(page.locator(".dot-tip")).toHaveText(/ 2020Zoho Corporation$/);
    await page.waitForTimeout(400);
    await expect(page.locator(".dot-tip")).toHaveCSS("opacity", "1");
  });
});

