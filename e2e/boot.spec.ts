import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Playwright's own `test`: a fresh session, so the boot screen hasn't been seen (the other specs mark it seen).

test("the home boot screen shows once per session and Continue reveals the page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const html = page.locator("html");
  const h1 = page.locator("h1");
  await expect(html).toHaveAttribute("data-boot", "on");
  const cont = page.getByRole("button", { name: "Continue" });
  await expect(cont).toBeFocused();
  // The real page is server-rendered underneath but hidden until Continue.
  await expect(h1).toHaveText(/Szymon\s*Klejny/);
  await expect(h1).toBeHidden();
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);

  await page.keyboard.press("Enter");
  await expect(html).toHaveAttribute("data-boot", "go");
  await expect(h1).toBeVisible();
  await expect(html).not.toHaveAttribute("data-boot");
  expect(await page.evaluate(() => sessionStorage.getItem("booted"))).toBe("1");
  // Focus went to the start of the page, so the next Tab is the skip link.
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();

  await page.reload();
  await expect(h1).toBeVisible();
  await expect(html).not.toHaveAttribute("data-boot");
});

test("Escape skips the boot screen, and other pages never show it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/about/");
  await expect(page.locator("html")).not.toHaveAttribute("data-boot");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-boot", "on");
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).not.toHaveAttribute("data-boot");
  await expect(page.locator("h1")).toBeVisible();
});

test("reduced motion, Effects off and no JavaScript go straight to the content", async ({ page, browser, baseURL }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-boot");
  await expect(page.locator("h1")).toBeVisible();

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => localStorage.setItem("motion", "off"));
  await page.reload();
  await expect(page.locator("html")).not.toHaveAttribute("data-boot");
  await expect(page.locator("h1")).toBeVisible();

  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const noJs = await context.newPage();
    await noJs.goto("/");
    await expect(noJs.locator("h1")).toBeVisible();
    await expect(noJs.getByRole("button", { name: "Continue" })).toBeHidden();
  } finally {
    await context.close();
  }
});
