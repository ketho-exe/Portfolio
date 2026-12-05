import type { Metadata } from "next";
import { site } from "@/content/site";

/**
 * Open Graph fields every page shares. A page's `openGraph` replaces the layout's (Next merges metadata
 * shallowly), so `pageMetadata` spreads these back in.
 */
export const baseOpenGraph = { type: "website", siteName: site.name, locale: "en_GB" } as const;

/** The home page's <title>; also the layout default. */
export const homeTitle = `${site.name} · ${site.role}`;

/**
 * app/opengraph-image.png (made by scripts/make-brand-images.mjs). The file convention only fills it in where no page
 * sets `openGraph`. The alt text reads out the image's words; keep it in step with opengraph-image.alt.txt.
 */
const shareImage = {
  url: "/opengraph-image.png",
  type: "image/png",
  width: 1200,
  height: 630,
  alt: `${site.name}, software developer: Software that cuts busywork.`,
};

type PageMeta = {
  /** Page title; the layout template appends " · {name}" unless `absolute`. Omit for the home title. */
  title?: string;
  absolute?: boolean;
  description?: string;
  /** Articles get og:type "article" with the author's About page. */
  article?: { published?: string; updated?: string };
};

/**
 * Page metadata with a self-referencing canonical URL, og:url and matching og:title/description,
 * resolved against `metadataBase`. `path` ends with "/" to match `trailingSlash: true`.
 */
export function pageMetadata(path: `/${string}`, meta: PageMeta = {}): Metadata {
  const { title, absolute, description = site.description, article } = meta;
  const fullTitle = !title ? homeTitle : absolute ? title : `${title} · ${site.name}`;
  const og = { ...baseOpenGraph, url: path, title: fullTitle, description, images: [shareImage] };
  return {
    ...(title && { title: absolute ? { absolute: title } : title }),
    description,
    alternates: { canonical: path },
    openGraph: article
      ? {
          ...og,
          type: "article",
          authors: [`${site.url ?? ""}/about/`],
          ...(article.published && { publishedTime: article.published }),
          ...((article.updated ?? article.published) && { modifiedTime: article.updated ?? article.published }),
        }
      : og,
  };
}
