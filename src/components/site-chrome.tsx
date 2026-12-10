import Link from "next/link";
import { nav, site } from "@/content/site";
import { MotionSwitch } from "./motion-switch";
import { NavLinks, PathLabel, TabLinks } from "./nav-links";
import { rv } from "./reveal";
import { SessionCounter } from "./session-counter";

const host = site.url ? new URL(site.url).hostname.replace(/^www\./, "") : site.name;

/** Top bar on the glass: the host and the current path, then the nav. Sticky inside the glass. */
export function SiteHeader() {
  return (
    <header
      style={rv(0.55)}
      className="rv rv-down sticky top-0 z-20 -mx-(--page-px) border-b-2 border-border bg-surface px-(--page-px) [text-shadow:inherit]"
    >
      <div className="relative mx-auto flex h-(--header-h) max-w-[1200px] items-center justify-between gap-3 px-1 font-term text-[22px] leading-none uppercase sm:px-2">
        <span className="flex min-w-0 items-center gap-2">
          {/* Accessible name "sklejny.dev, home" contains the visible text (WCAG 2.5.3). */}
          <Link href="/" className="inv inline-flex min-h-10 shrink-0 items-center px-1.5">
            {host}
            <span className="sr-only">, home</span>
          </Link>
          <PathLabel className="truncate text-soft max-xl:hidden" />
        </span>
        <SessionCounter className="hidden 2xl:flex" />
        <nav aria-label="Main" className="hidden md:block">
          <NavLinks />
        </nav>
        {/* From 1280px (the glass is narrower than the window); below that the switch is in the footer HUD only. */}
        <MotionSwitch className="max-xl:hidden" />
      </div>
    </header>
  );
}

/** Below 768px the header nav is replaced by this bottom tab bar. */
export function TabBar() {
  return (
    <nav aria-label="Sections" className="sticky bottom-3 z-20 flex justify-center px-1 pt-2 md:hidden">
      <TabLinks />
    </nav>
  );
}

const footerLink = "bracket inline-flex min-h-11 items-center px-1 text-soft";

export function SiteFooter() {
  const external = [
    site.linkedin && { label: "LinkedIn", href: site.linkedin },
    site.github && { label: "GitHub", href: site.github },
  ].filter((x): x is { label: string; href: string } => Boolean(x));

  // Build-time year: every deploy rebuilds the site, and a client-side year would cost a hydration
  // workaround for a footer detail.
  const year = new Date().getFullYear();

  return (
    <footer style={rv(1.35)} className="rv relative mx-auto mt-8 w-full max-w-[1200px] px-4 pb-6 sm:px-6 md:pb-28">
      <div className="flex flex-wrap items-center justify-between gap-6 border-t-2 border-border-strong pt-8">
        <div>
          <p className="font-display text-display-6">{site.name}</p>
          <p className="mt-2 font-term text-xl leading-none text-muted uppercase">Static site · no tracking</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-3 gap-y-1">
          <Link href="/" className={footerLink}>
            Home
          </Link>
          {nav.map(({ href, label }) => (
            <Link key={href} href={href} prefetch={href === "/playground/" ? false : undefined} className={footerLink}>
              {label}
            </Link>
          ))}
          {external.map((l) => (
            <a key={l.label} href={l.href} className={footerLink} target="_blank" rel="noopener noreferrer">
              {l.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </nav>
        <a href="#top" className="inv inline-flex min-h-11 items-center px-2 font-term text-xl text-soft uppercase">
          Back to top ↑
        </a>
      </div>
      {/* HUD row, like the corners of a terminal screen. */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border pt-4 font-term text-xl leading-none text-muted uppercase">
        <span>
          © {year} {site.name}
        </span>
        <MotionSwitch />
        <span className="max-md:hidden">
          &gt; Say hello<span aria-hidden="true" className="cursor ml-2 inline-block h-[18px] w-[10px] translate-y-[3px] bg-fg" />
        </span>
        {site.email && (
          <a href={`mailto:${site.email}`} className={footerLink}>
            Email
          </a>
        )}
      </div>
    </footer>
  );
}
