import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { servicePaths } from "@/content/services";
import { site } from "@/content/site";
import { articles } from "@/content/writing";

export const dynamic = "force-static";

/** Sitemap URLs must be absolute, so this stays empty until `site.url` is set. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.url) return [];
  const paths = [
    "/",
    "/projects/",
    ...servicePaths,
    "/playground/",
    "/writing/",
    "/about/",
    "/contact/",
    ...projects.map((p) => `/projects/${p.slug}/`),
    ...articles.map((a) => `/writing/${a.slug}/`),
  ];
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
