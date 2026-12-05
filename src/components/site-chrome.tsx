import Link from "next/link";
import { nav, site } from "@/content/site";
import { MotionSwitch } from "./motion-switch";
import { NavLinks, TabLinks } from "./nav-links";
import { SessionCounter } from "./session-counter";

const initials = site.name
  .split(" ")
  .map((w) => w[0])
  .join("");

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 px-4 pt-3 sm:px-6">
      <div className="chrome relative mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 rounded-card pr-2 pl-3">
        {/* Accessible name "Szymon Klejny, home" contains the visible name (WCAG 2.5.3). */}
        <Link href="/" className="glitch flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-chip bg-accent font-mono text-sm font-medium text-accent-fg"
          >
            {initials}
          </span>
          <span className="truncate font-medium">{site.name}</span>
          <span className="sr-only">, home</span>
        </Link>
        <SessionCounter className="hidden xl:flex" />
        <nav aria-label="Main" className="hidden md:block">
          <NavLinks />
        </nav>
        {/* From 1024px; below that the switch lives in the footer HUD only, so the nav fits. */}
        <MotionSwitch className="max-lg:hidden" />
      </div>
    </header>
  );
}

/** Below 768px the header nav is replaced by this bottom tab bar. */
export function TabBar() {
  return (
    <nav aria-label="Sections" className="sticky bottom-4 z-20 flex justify-center px-2 pb-4 min-[360px]:px-3 md:hidden">
      <TabLinks />
    </nav>
  );
}

/** The CRT screen: bezel, scanlines and a rolling band over the page. Decoration only; see .crt in globals.css. */
export function ScreenFrame() {
  return (
    <div aria-hidden="true" className="crt">
      <div className="crt-scan" />
      <div className="crt-roll" />
    </div>
  );
}

const footerLink = "bracket glitch inline-flex min-h-11 items-center text-soft hover:text-fg";

export function SiteFooter() {
  const external = [
    site.linkedin && { label: "LinkedIn", href: site.linkedin },
    site.github && { label: "GitHub", href: site.github },
  ].filter((x): x is { label: string; href: string } => Boolean(x));

  // Build-time year: every deploy rebuilds the site, and a client-side year would cost a hydration
  // workaround for a footer detail.
  const year = new Date().getFullYear();

  return (
    <footer className="relative mx-auto mt-8 w-full max-w-[1200px] px-4 pb-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-6 border-t border-border pt-8">
        <div>
          <p className="font-display text-display-6 leading-tight">{site.name}</p>
          <p className="mt-2 font-mono text-xs text-muted">Static site · no tracking</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-1">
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
        <a href="#top" className="inline-flex min-h-11 items-center font-mono text-sm text-muted hover:text-fg">
          Back to top ↑
        </a>
      </div>
      {/* HUD row, like the corners of a VCR screen. */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border pt-4 font-mono text-[13px] tracking-[-0.02em] text-muted uppercase">
        <span>
          © {year} {site.name}
        </span>
        <MotionSwitch />
        <span className="max-md:hidden">Source: after-hours terminal</span>
        {site.email && (
          <a href={`mailto:${site.email}`} className={footerLink}>
            Email
          </a>
        )}
      </div>
    </footer>
  );
}
