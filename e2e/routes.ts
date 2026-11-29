import { projects } from "../src/content/projects";
import { articles } from "../src/content/writing";

/** Every exported page. Project and article pages come from content, so new ones are covered automatically. */
export const routes = [
  "/",
  "/projects/",
  "/playground/",
  "/writing/",
  "/about/",
  "/contact/",
  ...projects.map((p) => `/projects/${p.slug}/`),
  ...articles.map((a) => `/writing/${a.slug}/`),
];

export const articleRoutes = articles.map((a) => `/writing/${a.slug}/`);
