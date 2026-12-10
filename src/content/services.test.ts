import { describe, expect, it } from "vitest";
import { getProject } from "./projects";
import { automationExamples, enquiryHref, servicePaths, services, servicesForProject } from "./services";
import { site } from "./site";

describe("services content", () => {
  it("links only to case studies that exist", () => {
    for (const s of services) for (const slug of s.projects) expect(getProject(slug), slug).toBeDefined();
    for (const g of automationExamples)
      for (const item of g.items) {
        const slug = item.proof?.href.match(/^\/projects\/([^/]+)\/$/)?.[1];
        if (slug) expect(getProject(slug), slug).toBeDefined();
      }
  });

  it("only marks work as done before when there's a case study for it", () => {
    for (const g of automationExamples)
      for (const item of g.items)
        if (item.proof?.label === "Done before") expect(item.proof.href).toMatch(/^\/projects\/[^/]+\/$/);
  });

  it("has a page or section for every service, and every page is in servicePaths", () => {
    for (const s of services) expect(servicePaths).toContain(s.href.replace(/#.*$/, ""));
  });

  it("builds a mailto link with the subject and prompts, encoded", () => {
    const href = enquiryHref(services[0])!;
    const url = new URL(href);
    expect(url.protocol).toBe("mailto:");
    expect(url.pathname).toBe(site.email);
    expect(url.searchParams.get("subject")).toBe("Website enquiry");
    const body = url.searchParams.get("body")!;
    expect(body.startsWith(`Hi ${site.firstName},`)).toBe(true);
    for (const p of services[0].enquiry.prompts) expect(body).toContain(p);
    expect(href).not.toMatch(/[ \n]/);
  });

  it("maps each professional case study to a service", () => {
    expect(servicesForProject("billing-run-automation")[0].slug).toBe("automation");
    expect(servicesForProject("facilities-management-app")[0].slug).toBe("development");
  });
});
