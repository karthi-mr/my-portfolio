import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

/*
 * Automatic accessibility checks (axe): readable contrast, names for buttons and links, heading order, …
 * Every page is checked in both themes, on desktop and mobile. axe finds many problems, not all of them.
 */

const PAGES: string[] = [
  "/home", "/about", "/projects", "/experience", "/skills", "/certificates", "/contact",
  "/notes", "/notes/link-previews-for-react-sites", "/resume", "/does-not-exist",
];

/** everything that fades in must be fully visible first, otherwise axe measures half-faded colors */
async function settle(page: Page): Promise<void> {
  // scrolls to the first element that is still faded until there is none left
  await expect.poll(() => page.evaluate(() => {
    const faded: HTMLElement[] = [...document.querySelectorAll<HTMLElement>('main [style*="opacity"]')]
      .filter(element => element.checkVisibility() && Number(getComputedStyle(element).opacity) < 1);
    faded[0]?.scrollIntoView({ block: "center", behavior: "instant" });
    return faded.length;
  }), { intervals: [100], timeout: 15_000 }).toBe(0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
}

async function expectAccessible(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  // short, readable list: rule, what to do, and the elements
  expect(violations.map(({ id, help, nodes }) => ({ id, help, elements: nodes.map(node => `${node.target.join(" ")} — ${node.any[0]?.message ?? ""}`) }))).toEqual([]);
}

for (const theme of ["light", "dark"] as const) {
  test.describe(`accessibility, ${theme} theme`, () => {
    test.use({ colorScheme: theme, contextOptions: { reducedMotion: "reduce" } });

    for (const path of PAGES) {
      test(path, async ({ page }) => {
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await settle(page);
        await expectAccessible(page);
      });
    }

    test("open project", async ({ page }) => {
      await page.goto("/projects/trackly");
      await expect(page.locator("dialog.project-modal")).toBeVisible();
      await settle(page);
      await expectAccessible(page);
    });

    test("open mobile menu", async ({ page, isMobile }) => {
      test.skip(!isMobile, "the menu button only exists on small screens");
      await page.goto("/home");
      await page.getByRole("button", { name: "Open menu" }).click();
      await expect(page.getByRole("button", { name: "Close menu" })).toBeFocused();
      await page.waitForTimeout(600); // the menu items slide in
      await expectAccessible(page);
    });
  });
}
