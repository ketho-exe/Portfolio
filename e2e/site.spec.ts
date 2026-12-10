import { expect, screenTop, test, type Page } from "./test";
import { articleRoutes, routes } from "./routes";

const PRODUCTION_ORIGIN = "https://www.sklejny.dev";

test.describe("every page", () => {
  for (const route of routes) {
    test(`${route} renders with one h1, a title and no overflow or console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page).toHaveTitle(/Szymon Klejny/);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });

    test(`${route} has a self-referencing canonical URL and full Open Graph tags`, async ({ page }) => {
      await page.goto(route);
      const url = `${PRODUCTION_ORIGIN}${route}`;
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
      // A page's openGraph replaces the layout's, so check the shared fields survived.
      for (const [property, value] of [
        ["og:url", url],
        ["og:site_name", "Szymon Klejny"],
        ["og:locale", "en_GB"],
        ["og:type", articleRoutes.includes(route) ? "article" : "website"],
        ["og:image", `${PRODUCTION_ORIGIN}/opengraph-image.png`],
      ]) {
        await expect(page.locator(`meta[property="${property}"]`)).toHaveAttribute("content", value);
      }
    });
  }
});

test("at 320px the home link fits in the header and the Effects switch is in the footer HUD", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const home = page.getByRole("banner").getByRole("link", { name: /home/ });
  await expect(home).toBeVisible();
  expect(await home.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  // The header copy shows from 1280px; below that the footer HUD has the only one.
  await expect(page.getByRole("banner").getByRole("button", { name: "Effects" })).toBeHidden();
  await expect(page.getByRole("contentinfo").getByRole("button", { name: "Effects" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("main navigation reaches every section", async ({ page, isMobile }) => {
  await page.goto("/");
  // Phones and tablets get a bottom tab bar instead of the header links.
  const nav = page.getByRole("navigation", { name: isMobile ? "Sections" : "Main" });
  for (const [label, path, heading] of [
    ["Work", "/projects/", /built/i],
    ["Services", "/services/", /busywork/i],
    ["Playground", "/playground/", /automation playground/i],
    // Six tabs don't fit at 320px, so phones reach the Blog and About from the home page and footer (tested below).
    ...(isMobile ? [] : ([["Blog", "/writing/", /^Blog$/], ["About", "/about/", /./]] as const)),
    ["Contact", "/contact/", /./],
  ] as const) {
    await nav.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(page.locator("h1")).toHaveText(heading);
    await expect(nav.getByRole("link", { name: label, exact: true })).toHaveAttribute("aria-current", "page");
  }
  await page.getByRole("link", { name: /home/ }).click();
  await expect(page).toHaveURL("/");
});

test("the header nav never overlaps the home link", async ({ page }) => {
  for (const width of [768, 900, 1023, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/services/");
    const gap = await page.evaluate(() => {
      const nav = document.querySelector('nav[aria-label="Main"] ul')!.getBoundingClientRect();
      const home = document.querySelector('header a[href="/"]')!.getBoundingClientRect();
      return nav.left - home.right;
    });
    expect(gap, `at ${width}px`).toBeGreaterThan(8);
  }
});

test("from 768px the header nav shows; below it the tab bar does", async ({ page }) => {
  for (const [width, header, tabs] of [
    [767, false, true],
    [768, true, false],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible({ visible: header });
    await expect(page.getByRole("navigation", { name: "Sections" })).toBeVisible({ visible: tabs });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  }
});

test("tabbing keeps the focused element clear of the sticky header and tab bar", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the tab bar only shows on phones");
  await page.goto("/about/");
  const chrome = await page.evaluate(() => ({
    top: document.querySelector("header")!.getBoundingClientRect().bottom,
    bottom: document.querySelector('nav[aria-label="Sections"] ul')!.getBoundingClientRect().top,
  }));
  const hidden: string[] = [];
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press("Tab");
    const f = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const r = el.getBoundingClientRect();
      // The skip link is position: fixed, so it never scrolls under anything.
      const skip = el === document.body || getComputedStyle(el).position === "fixed";
      return { inChrome: skip || !!el.closest("header, nav[aria-label=Sections]"), top: r.top, bottom: r.bottom, text: el.textContent?.trim().slice(0, 30) };
    });
    if (!f.inChrome && (f.top < chrome.top - 1 || f.bottom > chrome.bottom + 1)) hidden.push(`${f.text} (${f.top}–${f.bottom})`);
  }
  expect(hidden).toEqual([]);
});

const PERSON_ID = `${PRODUCTION_ORIGIN}/#person`;
const WEBSITE_ID = `${PRODUCTION_ORIGIN}/#website`;

async function jsonLd(page: Page) {
  const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
  return scripts.map((s) => JSON.parse(s));
}

test("home structured data is one WebSite and one Person with stable ids", async ({ page }) => {
  await page.goto("/");
  const blocks = await jsonLd(page);
  expect(blocks).toHaveLength(1);
  const graph = blocks[0]["@graph"];
  const website = graph.find((n: { "@type": string }) => n["@type"] === "WebSite");
  const person = graph.find((n: { "@type": string }) => n["@type"] === "Person");
  expect(website).toMatchObject({ "@id": WEBSITE_ID, url: `${PRODUCTION_ORIGIN}/`, name: "Szymon Klejny", publisher: { "@id": PERSON_ID } });
  expect(person).toMatchObject({ "@id": PERSON_ID, name: "Szymon Klejny" });
  // GitHub is verified; the sign-in-gated LinkedIn link stays ordinary navigation.
  expect(person.sameAs).toEqual(["https://github.com/ketho-exe"]);
});

test("About is a ProfilePage whose main entity is the same Person", async ({ page }) => {
  await page.goto("/about/");
  const [profile] = await jsonLd(page);
  expect(profile["@type"]).toBe("ProfilePage");
  expect(profile.isPartOf).toEqual({ "@id": WEBSITE_ID });
  expect(profile.mainEntity["@id"]).toBe(PERSON_ID);
  expect(profile.mainEntity.name).toBe("Szymon Klejny");
});

test("articles are BlogPostings by the shared Person, without an article-specific image", async ({ page }) => {
  for (const route of articleRoutes) {
    await page.goto(route);
    const [post] = await jsonLd(page);
    expect(post["@type"]).toBe("BlogPosting");
    expect(post.url).toBe(`${PRODUCTION_ORIGIN}${route}`);
    expect(post.author["@id"]).toBe(PERSON_ID);
    expect(post.publisher).toEqual({ "@id": PERSON_ID });
    expect(post.isPartOf).toEqual({ "@id": WEBSITE_ID });
    expect(post).not.toHaveProperty("image");
    // textContent: display type is uppercased in CSS only.
    expect(post.headline).toBe((await page.locator("h1").textContent())?.trim());
  }
});

test("the Blog is reachable from the home page and the footer, including at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await expect(page.getByRole("region", { name: "How the workflows work" }).getByText("Blog", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /^All blog posts/ }).click();
  // The label is Blog; the URL and canonical stay /writing/.
  await expect(page).toHaveURL("/writing/");
  await expect(page.locator("h1")).toHaveText("Blog");
  await expect(page).toHaveTitle(/^Blog · Szymon Klejny$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${PRODUCTION_ORIGIN}/writing/`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Blog", exact: true })).toBeVisible();
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Writing", exact: true })).toHaveCount(0);
});

test("an article's breadcrumb leads back to the Blog", async ({ page }) => {
  await page.goto(articleRoutes[0]);
  const crumb = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Blog", exact: true });
  await expect(crumb).toHaveAttribute("href", "/writing/");
  await crumb.click();
  await expect(page).toHaveURL("/writing/");
});

// The footer link used to target the sticky header, which only moved the page ~92px. The page scrolls in the glass.
for (const route of ["/", "/about/", articleRoutes[0]]) {
  test(`Back to top on ${route} returns to scroll position 0 by mouse and keyboard`, async ({ page }) => {
    await page.goto(route);
    const target = await page.evaluate(() => {
      const el = document.getElementById("top")!;
      return { position: getComputedStyle(el).position, inHeader: !!el.closest("header") };
    });
    expect(target).toEqual({ position: "static", inHeader: false });
    const link = page.getByRole("contentinfo").getByRole("link", { name: /Back to top/ });
    await expect(link).toHaveAttribute("href", "#top");
    for (const via of ["mouse", "keyboard"] as const) {
      await page.evaluate(() => document.getElementById("screen")!.scrollTo(0, 1e6));
      await expect.poll(() => screenTop(page)).toBeGreaterThan(300);
      if (via === "mouse") {
        await link.click();
      } else {
        await link.focus();
        await page.keyboard.press("Enter");
      }
      await expect.poll(() => screenTop(page)).toBe(0);
    }
  });
}

test("after Back to top, the skip link still moves focus to the main content", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard journey");
  await page.goto("/about/");
  const back = page.getByRole("contentinfo").getByRole("link", { name: /Back to top/ });
  await back.focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => screenTop(page)).toBe(0);
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("the article is readable at 320px and its links are crawlable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 640 }, baseURL });
  const page = await context.newPage();
  try {
    await page.goto("/writing/");
    for (const route of articleRoutes) {
      const link = page.locator(`main a[href="${route}"]`).first();
      await expect(link).toBeAttached();
      expect(((await link.textContent()) ?? "").trim().length).toBeGreaterThan(10);
    }
    await page.goto("/");
    await expect(page.locator(`a[href="${articleRoutes[0]}"]`).first()).toBeAttached();

    await page.goto(articleRoutes[0]);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("article")).toContainText("PDF text layer first, English OCR second");
    for (const href of ["/playground/", "/projects/document-intake-pipeline/", "/projects/automation-playground/"]) {
      await expect(page.locator(`article a[href="${href}"]`).first()).toBeAttached();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  } finally {
    await context.close();
  }
});

test("only the home page's closing call to action has an accent word", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator(":is(h1, h2, h3) em")).toHaveCount(route === "/" ? 1 : 0);
    if (route === "/") await expect(page.locator("#cta-title em")).toHaveText("spreadsheets?");
  }
});

test("only long case studies show the reading progress bar and contents list", async ({ page }) => {
  for (const [slug, long] of [
    ["automation-playground", true],
    ["facilities-management-app", false],
  ] as const) {
    await page.goto(`/projects/${slug}/`);
    await expect(page.getByRole("navigation", { name: "On this page" })).toHaveCount(long ? 1 : 0);
    await expect(page.locator(".read-progress")).toHaveCount(long ? 1 : 0);
    await expect(page.getByRole("link", { name: "Ask me about this" })).toBeVisible();
  }
});

test("a project in the index opens its case study", async ({ page }) => {
  await page.goto("/projects/");
  await page.getByRole("link", { name: /Facilities Management App/ }).click();
  await expect(page).toHaveURL("/projects/facilities-management-app/");
  await expect(page.locator("h1")).toHaveText("Facilities Management App");
});

test("the project filter narrows the index", async ({ page }) => {
  await page.goto("/projects/");
  await page.getByRole("button", { name: /Personal & demos/ }).click();
  await expect(page.getByRole("status")).toHaveText(/Showing 1 of 5/);
  await expect(page.getByRole("link", { name: /Automation Playground/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Facilities Management App/ })).toHaveCount(0);
});

test("unknown pages return 404 with a way home", async ({ page }) => {
  const res = await page.goto("/does-not-exist/");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText(/cancelled/);
  await expect(page.getByText("/does-not-exist/")).toBeVisible();
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL("/");
});

test("a 404 with a malformed escape in the path shows it as typed", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const res = await page.goto("/%E0%A4%A/");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("/%E0%A4%A/")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the home highlights sit under one visually hidden heading", async ({ page }) => {
  await page.goto("/");
  const highlights = page.getByRole("region", { name: "Highlights" });
  await expect(highlights.getByRole("heading", { level: 2 })).toHaveText("Highlights");
  await expect(highlights.getByText("≤ 30 minutes")).toBeVisible();
});

test("the home playground panel shows a real run of the invoice workflow, labelled as a sample", async ({ page }) => {
  await page.goto("/");
  const run = page.getByRole("figure", { name: /Invoice extraction/ });
  await expect(run).toContainText("brightline-inv-20431.pdf");
  await expect(run).toContainText("sample run");
  await expect(run).toContainText("£337.68");
  await expect(run).toContainText("Ready for approval");
  await expect(run.getByText(/text extraction is\s+simulated/)).toBeVisible();
});

test("ids on the About page are unique", async ({ page }) => {
  await page.goto("/about/");
  const ids = await page.locator("[id]").evaluateAll((els) => els.map((e) => e.id));
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
});

test("the Effects switch turns the bend and moving effects off, keeps both copies in step and remembers it", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const html = page.locator("html");
  const footer = page.getByRole("contentinfo").getByRole("button", { name: "Effects" });
  const header = page.getByRole("banner").getByRole("button", { name: "Effects" });
  const effects = () =>
    page.evaluate(() => ({
      bend: getComputedStyle(document.querySelector(".crt-bend")!).filter,
      glow: getComputedStyle(document.querySelector("#hero-title")!).textShadow,
      ribbon: getComputedStyle(document.querySelector(".ribbon-track")!).animationName,
      cursor: getComputedStyle(document.querySelector(".cursor")!).animationName,
    }));

  await expect(footer).toHaveAttribute("aria-pressed", "true");
  await expect(footer).toContainText("[on]");
  const on = await effects();
  // The bend is desktop-only (from 768px).
  expect(on.bend).toBe(isMobile ? "none" : 'url("#crt-bend")');
  expect(on.ribbon).toBe("marquee");
  expect(on.cursor).toBe("blink");

  await footer.click();
  await expect(footer).toHaveAttribute("aria-pressed", "false");
  await expect(footer).toContainText("[off]");
  if (!isMobile) await expect(header).toHaveAttribute("aria-pressed", "false");
  await expect(html).toHaveAttribute("data-motion", "off");
  await expect(html).toHaveAttribute("data-tilt", "off");
  const off = await effects();
  expect(off).toMatchObject({ bend: "none", ribbon: "none", cursor: "none" });
  // The headline keeps the screen's glow but loses its stronger pulse.
  expect(off.glow).not.toBe(on.glow);

  await page.reload();
  await expect(html).toHaveAttribute("data-motion", "off");
  await expect(footer).toHaveAttribute("aria-pressed", "false");
});

test("reduced motion stops the tilt and moving effects; the static bend stays", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("contentinfo").getByRole("button", { name: "Effects" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-tilt", "off");
  const fx = await page.evaluate(() => ({
    bend: getComputedStyle(document.querySelector(".crt-bend")!).filter,
    ribbon: getComputedStyle(document.querySelector(".ribbon-track")!).animationName,
    housing: getComputedStyle(document.querySelector(".crt-housing")!).transform,
  }));
  expect(fx).toEqual({ bend: isMobile ? "none" : 'url("#crt-bend")', ribbon: "none", housing: "none" });
});

test("the mouse tilts the screen on desktop; touch screens never tilt", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/about/");
  const housing = () => page.evaluate(() => document.querySelector<HTMLElement>(".crt-housing")!.style.transform);
  await page.mouse.move(40, 40);
  await page.mouse.move(60, 50);
  if (isMobile) {
    await expect(page.locator("html")).toHaveAttribute("data-tilt", "off");
    expect(await housing()).toBe("");
  } else {
    await expect.poll(housing).toMatch(/rotateX\(.+\) rotateY\(-.+\)/);
  }
});

test("the glass overlays never take clicks: the header link and contact button are hit where they're drawn", async ({ page, isMobile }) => {
  await page.goto("/about/");
  const overlays = await page.evaluate(() =>
    [...document.querySelectorAll(".crt-sweep, .crt-grid, .crt-vignette, .crt-sheen, .crt-glare")].map((el) => ({
      pointer: getComputedStyle(el).pointerEvents,
      hidden: el.getAttribute("aria-hidden"),
    })),
  );
  expect(overlays).toHaveLength(5);
  for (const o of overlays) expect(o).toEqual({ pointer: "none", hidden: "true" });
  const hit = async (selector: string) => {
    const box = (await page.locator(selector).first().boundingBox())!;
    return page.evaluate(
      ([x, y, sel]) => !!document.elementFromPoint(x, y)?.closest(sel),
      [box.x + box.width / 2, box.y + box.height / 2, selector] as const,
    );
  };
  expect(await hit('header a[href="/"]')).toBe(true);
  if (!isMobile) expect(await hit(".fab-trigger")).toBe(true);
});

test("keyboard scrolling and route changes move the glass, not the window", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard journey");
  await page.goto("/about/");
  await page.locator("body").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("PageDown");
  await expect.poll(() => screenTop(page)).toBeGreaterThan(200);
  await page.keyboard.press("End");
  await expect.poll(() => screenTop(page)).toBeGreaterThan(600);
  await page.getByRole("contentinfo").getByRole("link", { name: "Work", exact: true }).click();
  await expect(page).toHaveURL("/projects/");
  await expect.poll(() => screenTop(page)).toBe(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("the contact button opens email, LinkedIn and GitHub links", async ({ page, isMobile }) => {
  test.skip(isMobile, "the button is desktop-only; phones use the tab bar's Contact tab");
  await page.goto("/about/");
  const button = page.getByRole("button", { name: "Contact me" });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  const links = page.getByRole("list", { name: "Contact links" });
  await expect(links.getByRole("link", { name: "Email" })).toHaveAttribute("href", /^mailto:/);
  await expect(links.getByRole("link", { name: /GitHub/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(button).toBeFocused();
});

type Box = { x: number; y: number; width: number; height: number };
const centre = (b: Box) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

test("the contact links fan out on a quarter arc: Email above, LinkedIn upper-left, GitHub left", async ({ page, isMobile }) => {
  test.skip(isMobile, "the button is desktop-only");
  // Reduced motion: the arc must still open, just without the fan-out transition.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about/");
  const button = page.getByRole("button", { name: "Contact me" });
  const links = page.locator("#contact-links a");
  await expect(links).toHaveCount(3);

  // Closed: inert and hidden, so the links can't be tabbed to or clicked.
  await expect(page.locator("#contact-links")).toHaveAttribute("inert", "");
  for (let i = 0; i < 3; i++) await expect(links.nth(i)).toBeHidden();

  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  const list = page.getByRole("list", { name: "Contact links" });
  const [email, linkedin, github] = [/^Email/, /^LinkedIn/, /^GitHub/].map((name) => list.getByRole("link", { name }));
  for (const l of [email, linkedin, github]) await expect(l).toBeVisible();

  const trigger = (await button.boundingBox())!;
  const boxes = await Promise.all([email, linkedin, github].map(async (l) => (await l.boundingBox())!));
  const c = centre(trigger);
  const [e, li, gh] = boxes.map(centre);

  expect(Math.abs(e.x - c.x)).toBeLessThan(2);
  expect(e.y).toBeLessThan(c.y - 60);
  expect(Math.abs(gh.y - c.y)).toBeLessThan(2);
  expect(gh.x).toBeLessThan(c.x - 60);
  expect(li.x).toBeLessThan(c.x - 40);
  expect(li.y).toBeLessThan(c.y - 40);
  expect(li.x).toBeGreaterThan(gh.x + 10);
  expect(li.y).toBeGreaterThan(e.y + 10);
  // Same radius: on an arc centred on the trigger.
  for (const p of [e, li, gh]) expect(Math.abs(Math.hypot(p.x - c.x, p.y - c.y) - 96)).toBeLessThan(3);
  // No two links overlap each other or the trigger, and all fit the viewport.
  const all = [trigger, ...boxes];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) expect(overlaps(all[i], all[j])).toBe(false);
  const vp = page.viewportSize()!;
  for (const b of boxes) expect(b.x >= 0 && b.y >= 0 && b.x + b.width <= vp.width && b.y + b.height <= vp.height).toBe(true);

  // Hovering a link shows its name tag, outward from the arc, clear of the other links and the trigger.
  for (const [i, l] of [email, linkedin, github].entries()) {
    await l.hover();
    const tag = l.locator(".fab-label");
    await expect(tag).toHaveCSS("opacity", "1");
    const t = (await tag.boundingBox())!;
    for (const [j, b] of all.entries()) if (j !== i + 1) expect(overlaps(t, b)).toBe(false);
  }
  await expect(button).toHaveAttribute("aria-expanded", "true");
});

test("the contact arc keeps keyboard order and Escape returns focus; closed links aren't reachable", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard journey");
  await page.goto("/about/");
  const button = page.getByRole("button", { name: "Contact me" });
  const list = page.getByRole("list", { name: "Contact links" });

  await button.focus();
  await page.keyboard.press("Tab");
  await expect(list.getByRole("link")).toHaveCount(0);
  expect(await page.evaluate(() => !!document.activeElement?.closest("#contact-links"))).toBe(false);

  await button.focus();
  await page.keyboard.press("Enter");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  for (const name of [/^Email/, /^LinkedIn/, /^GitHub/]) {
    await page.keyboard.press("Tab");
    await expect(list.getByRole("link", { name })).toBeFocused();
  }
  await page.keyboard.press("Escape");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(button).toBeFocused();
});

test("on a phone, the contact button is hidden and the tab bar offers Contact instead", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone layout");
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Contact me" })).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Contact", exact: true })).toBeVisible();
});

test("on a wide touch screen, the contact button opens and closes with taps", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch journey");
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/about/");
  const button = page.getByRole("button", { name: "Contact me" });
  const linkedin = page.getByRole("list", { name: "Contact links" }).getByRole("link", { name: /LinkedIn/ });
  await button.tap();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(linkedin).toBeVisible();
  await button.tap();
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(linkedin).toBeHidden();
  // A tap elsewhere also closes it.
  await button.tap();
  await page.locator("h1").tap();
  await expect(button).toHaveAttribute("aria-expanded", "false");
});

test("on desktop, hovering previews the links and the pointer can reach them", async ({ page, isMobile }) => {
  test.skip(isMobile, "mouse journey");
  await page.goto("/about/");
  const button = page.getByRole("button", { name: "Contact me" });
  await button.hover();
  const linkedin = page.getByRole("list", { name: "Contact links" }).getByRole("link", { name: /LinkedIn/ });
  await expect(linkedin).toBeVisible();
  // Moving from the button up to a link keeps the menu open.
  await linkedin.hover();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(linkedin).toBeVisible();
  // Clicking pins it open; clicking the close button shuts it even with the mouse still over it.
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await page.mouse.move(10, 10);
  await expect(linkedin).toBeHidden();
});

test("CV downloads as a PDF", async ({ page, request }) => {
  await page.goto("/about/");
  const href = await page.getByRole("link", { name: /Download CV/ }).getAttribute("href");
  const res = await request.get(href!);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toBe("application/pdf");
  expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("skip link moves focus to main content", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard journey");
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("robots, sitemap and share image are served", async ({ request, page }) => {
  expect((await request.get("/robots.txt")).status()).toBe(200);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const sitemapText = await sitemap.text();
  expect(sitemapText).toContain("<urlset");
  // Absolute URLs must use the public domain; the vercel.app alias sits behind a login.
  expect(sitemapText).toContain(`<loc>${PRODUCTION_ORIGIN}/</loc>`);
  // Every exported route is listed, nothing else is.
  const locs = [...sitemapText.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
  expect(locs).toEqual(routes.map((r) => `${PRODUCTION_ORIGIN}${r}`).sort());
  expect(await (await request.get("/robots.txt")).text()).toContain(`Sitemap: ${PRODUCTION_ORIGIN}/sitemap.xml`);

  await page.goto("/");
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(new URL(og!).origin).toBe(PRODUCTION_ORIGIN);
  const res = await request.get(new URL(og!).pathname);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toBe("image/png");
  const icon = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
  const iconRes = await request.get(icon!);
  expect(iconRes.headers()["content-type"]).toBe("image/png");
  expect((await iconRes.body()).readUInt32BE(16)).toBe(180); // PNG width
  // The favicon is the SK badge in the accent (#FF5A2B, D-037), not the Next.js default.
  const favPixel = await page.evaluate(async () => {
    const img = new Image();
    img.src = "/favicon.ico";
    await img.decode();
    const ctx = Object.assign(document.createElement("canvas"), { width: 32, height: 32 }).getContext("2d")!;
    ctx.drawImage(img, 0, 0, 32, 32);
    return [...ctx.getImageData(16, 4, 1, 1).data];
  });
  expect(favPixel).toEqual([0xff, 0x5a, 0x2b, 255]);
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", /^Szymon Klejny, .+[^\n]$/);
});
