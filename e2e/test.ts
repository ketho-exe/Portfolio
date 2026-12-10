import { test as base } from "@playwright/test";

export { expect, type Page } from "@playwright/test";

/**
 * Every spec's `test`: the home page's boot screen counts as already seen this session, so journeys start on the
 * real page. boot.spec.ts uses Playwright's own `test` to check the boot screen itself.
 */
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.addInitScript(() => {
      try {
        sessionStorage.setItem("booted", "1");
      } catch {
        // No storage: the boot screen shows, and the spec fails visibly.
      }
    });
    await provide(page);
  },
});

/** The page scrolls inside the CRT glass (#screen), never the window. */
export const screenTop = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.getElementById("screen")!.scrollTop);
