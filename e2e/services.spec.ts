import { expect, test } from "./test";
import { routes } from "./routes";

// Freelance services pages (D-039). Each must work as a standalone landing page for an outreach email.

const pages = [
  { path: "/services/", h1: /busywork/i, subjects: ["Website enquiry", "Automation enquiry", "Software development enquiry"] },
  { path: "/services/websites/", h1: /get in touch/i, subjects: ["Website enquiry"] },
  { path: "/services/automation/", h1: /repetitive admin/i, subjects: ["Automation enquiry"] },
];

for (const { path, h1, subjects } of pages) {
  test(`${path} works as a landing page: heading, enquiry email, breadcrumbs, structured data`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("h1")).toHaveText(h1);
    // Pre-filled enquiry emails with the right subject.
    for (const subject of subjects) {
      const link = page.locator(`main a[href^="mailto:"][href*="subject=${encodeURIComponent(subject)}&"]`).first();
      await expect(link).toBeAttached();
      const url = new URL((await link.getAttribute("href"))!);
      expect(url.searchParams.get("subject")).toBe(subject);
      expect(url.searchParams.get("body")).toMatch(/^Hi Szymon,/);
    }
    await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Home" })).toBeVisible();
    // JSON-LD: a WebPage, breadcrumbs and at least one Service provided by the site's Person. No prices or ratings.
    const graphs = await page.locator('script[type="application/ld+json"]').allTextContents();
    const nodes = graphs.flatMap((g) => JSON.parse(g)["@graph"] ?? []);
    const types = nodes.map((n: { "@type": string }) => n["@type"]);
    expect(types).toEqual(expect.arrayContaining(["WebPage", "BreadcrumbList", "Service", "Person"]));
    for (const n of nodes.filter((n: { "@type": string }) => n["@type"] === "Service"))
      expect(n.provider["@id"]).toBe("https://www.sklejny.dev/#person");
    expect(graphs.join("")).not.toMatch(/"price"|aggregateRating|"review"/);
  });
}

test("the header marks Services as current on a service page", async ({ page, isMobile }) => {
  test.skip(isMobile, "header nav is desktop-only");
  await page.goto("/services/automation/");
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Services" })).toHaveAttribute("aria-current", "page");
});

test("a prospect can go from home to a service page and back to the evidence", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Work with me" }).click();
  await expect(page).toHaveURL("/services/");
  await page.getByRole("link", { name: /^Automation Repetitive admin/ }).click();
  await expect(page).toHaveURL("/services/automation/");
  await page.getByRole("link", { name: /Weekly Billing Run Automation/ }).click();
  await expect(page).toHaveURL("/projects/billing-run-automation/");
  // And from the case study back to the service.
  await page.getByRole("link", { name: /Need something similar\? Automation/ }).click();
  await expect(page).toHaveURL("/services/automation/");
});

test("the software development section is reachable from its link", async ({ page }) => {
  await page.goto("/projects/facilities-management-app/");
  await page.getByRole("link", { name: /Need something similar\? Software development/ }).click();
  await expect(page).toHaveURL("/services/#development");
  await expect(page.getByRole("heading", { name: /custom software and integrations/i })).toBeInViewport();
});

test("the contact page offers an enquiry email per service", async ({ page }) => {
  await page.goto("/contact/");
  const topics = page.getByRole("region", { name: "Start with a topic" });
  for (const name of ["Email about websites", "Email about automation", "Email about software"])
    await expect(topics.getByRole("link", { name })).toHaveAttribute("href", /^mailto:/);
});

test("no internal link on any page is broken", async ({ page, request }) => {
  test.skip(test.info().project.name === "mobile", "same links on both layouts");
  test.setTimeout(120_000);
  const seen = new Set<string>();
  for (const route of routes) {
    await page.goto(route);
    const hrefs = await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    for (const href of hrefs) seen.add(href.split("#")[0]);
  }
  const broken: string[] = [];
  for (const href of seen) {
    const res = await request.get(href);
    if (res.status() !== 200) broken.push(`${href} → ${res.status()}`);
  }
  expect(broken).toEqual([]);
});
