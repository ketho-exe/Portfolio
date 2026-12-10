import { site } from "@/content/site";
import type { Service } from "@/content/services";
import type { Article } from "@/content/writing";

/**
 * JSON-LD for search engines, built only from `site` and page content. One Person and one WebSite entity,
 * each with a stable @id, so every page that mentions them points at the same thing:
 * - home: WebSite + Person
 * - /about/: ProfilePage whose mainEntity is the Person
 * - articles: BlogPosting authored by the Person
 * LinkedIn stays out of `sameAs`: it's behind a sign-in wall and can't be verified. It's still linked in the UI.
 */

const origin = site.url ?? "";
export const ids = {
  website: `${origin}/#website`,
  person: `${origin}/#person`,
};

const abs = (path: string) => `${origin}${path}`;

const personRef = { "@type": "Person", "@id": ids.person, name: site.name, url: abs("/about/") };

export function person() {
  return {
    "@type": "Person",
    "@id": ids.person,
    name: site.name,
    jobTitle: site.role,
    description: site.description,
    url: abs("/about/"),
    ...(site.email && { email: `mailto:${site.email}` }),
    ...(site.github && { sameAs: [site.github] }),
  };
}

export function homeGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": ids.website,
        url: abs("/"),
        name: site.name,
        description: site.description,
        inLanguage: "en-GB",
        publisher: { "@id": ids.person },
      },
      person(),
    ],
  };
}

export function profilePage() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${abs("/about/")}#profilepage`,
    url: abs("/about/"),
    name: `About ${site.name}`,
    inLanguage: "en-GB",
    isPartOf: { "@id": ids.website },
    mainEntity: person(),
  };
}

export function blogPosting(a: Article) {
  const url = abs(`/writing/${a.slug}/`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: a.title,
    description: a.description,
    inLanguage: "en-GB",
    keywords: a.topics.join(", "),
    ...(a.published && { datePublished: a.published }),
    ...((a.updated ?? a.published) && { dateModified: a.updated ?? a.published }),
    author: personRef,
    publisher: { "@id": ids.person },
    isPartOf: { "@id": ids.website },
  };
}

/** Home › … › page, for pages below the top level. `trail` is [name, path] pairs after Home. */
export function breadcrumbList(trail: [name: string, path: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"] as const, ...trail].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: abs(path),
    })),
  };
}

/**
 * A service the Person offers (D-039). Only facts from src/content/services.ts: name, description, audience and the
 * offers. No prices, ratings or reviews.
 */
export function service(s: Service) {
  return {
    "@type": "Service",
    "@id": `${abs(s.href.replace(/#.*$/, ""))}#${s.slug}`,
    name: s.title,
    description: s.outcome,
    url: abs(s.href),
    provider: { "@id": ids.person },
    areaServed: { "@type": "Country", name: "United Kingdom" },
    audience: { "@type": "BusinessAudience", audienceType: s.audience.join(", ") },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: s.name,
      itemListElement: s.offers.map(([name, description]) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name, description },
      })),
    },
  };
}

/** A services page: the page itself, its breadcrumbs and the services it describes, with the Person they point to. */
export function servicesPage(path: string, name: string, description: string, list: Service[], trail: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${abs(path)}#webpage`,
        url: abs(path),
        name,
        description,
        inLanguage: "en-GB",
        isPartOf: { "@id": ids.website },
        about: list.map((s) => ({ "@id": service(s)["@id"] })),
      },
      breadcrumbList(trail),
      ...list.map(service),
      person(),
    ],
  };
}
