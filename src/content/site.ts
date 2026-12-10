/**
 * Site identity and contact details, as supplied by the owner (vault: 01 Strategy/Owner Profile.md).
 * `null` means "not supplied yet": the UI renders a visible <Placeholder> instead.
 * Never fill these with invented values — see AGENTS.md.
 */
export type SiteConfig = {
  name: string;
  firstName: string;
  role: string;
  tagline: string;
  /** Short positioning line for the home page and boot screen (D-038). */
  headline: string;
  /** One-line invitation under the headline. */
  pitch: string;
  description: string;
  email: string | null;
  linkedin: string | null;
  github: string | null;
  cvUrl: string | null;
  /** Production origin, no trailing slash. Used for the sitemap, robots.txt and absolute share URLs. */
  url: string | null;
};

export const site: SiteConfig = {
  name: "Szymon Klejny",
  firstName: "Szymon",
  role: "Software Developer & Automation Specialist",
  tagline: "Web development · Software solutions · Business automation · Integrations",
  // From the owner's approved CRT redesign (D-038).
  headline: "AI-first automation developer",
  pitch: "Tell me the boring part of your week. I'll make it run itself.",
  description:
    "Szymon Klejny is a software developer building business applications, workflow automation and integrations with Next.js, TypeScript, Supabase, Zapier and Glide.",
  email: "sklejny@gmail.com",
  // Behind LinkedIn's sign-in wall, so it can't be checked automatically. URL as supplied by the owner.
  linkedin: "https://www.linkedin.com/in/szymon-klejny-732a58296/",
  github: "https://github.com/ketho-exe",
  cvUrl: "/cv/szymon-klejny-cv.pdf",
  url: "https://www.sklejny.dev",
};

export const nav = [
  { href: "/projects/", label: "Work" },
  // Freelance services (D-039). Outreach links point at /services/websites/ and /services/automation/ directly.
  { href: "/services/", label: "Services" },
  { href: "/playground/", label: "Playground" },
  // Labelled Blog; the URL stays /writing/ so existing links, canonicals and the sitemap keep working.
  { href: "/writing/", label: "Blog" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
] as const;
