"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { nav } from "@/content/site";
import { Icon, type IconName } from "./icons";

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(href);

/** The header's path readout, "// ~/WORK". Decoration: the page's h1 already says where you are. */
export function PathLabel({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const item = nav.find(({ href }) => isActive(pathname, href));
  return (
    <span aria-hidden="true" className={className}>
      {"// ~/"}
      {item ? item.label : pathname === "/" ? "Home" : "404"}
    </span>
  );
}

/**
 * Links that leave the header between 768 and 1024px, where six don't fit beside the home link (D-039). They're the
 * ones the phone tab bar leaves out too; the footer always has them.
 */
const wideOnly = new Set<string>(["Blog", "About"]);

/** Desktop navigation (768px and up): VT323 links, inverse video on hover and focus. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-0.5">
      {nav.map(({ href, label }) => {
        const active = isActive(pathname, href);
        return (
          <li key={href} className={wideOnly.has(label) ? "max-lg:hidden" : undefined}>
            <Link
              href={href}
              // The playground bundle (React Flow, Zod) is large; don't prefetch it from every page.
              prefetch={href === "/playground/" ? false : undefined}
              aria-current={active ? "page" : undefined}
              className={`bracket inline-flex min-h-10 items-center px-1.5 text-[22px] lg:px-2.5 ${active ? "text-fg" : "text-soft"}`}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Six tabs don't fit at 320px, so Blog and About stay out of the tab bar; phones reach them from the home page
// and the footer. Services takes About's place (D-039): it's where a prospect from an outreach email goes next.
const tabIcons: Partial<Record<(typeof nav)[number]["label"], IconName>> = {
  Work: "work",
  Services: "bolt",
  Playground: "play",
  Contact: "contact",
};
const tabs: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  ...nav.flatMap(({ href, label }) => {
    const icon = tabIcons[label];
    return icon ? [{ href, label, icon }] : [];
  }),
];

/** Phone navigation (below 768px): a tab bar on the glass. The current tab is inverse. */
export function TabLinks() {
  const pathname = usePathname();
  return (
    <ul className="chrome flex gap-0.5 p-1 min-[360px]:[&_a]:min-w-15">
      {tabs.map(({ href, label, icon }) => {
        const active = href === "/" ? pathname === "/" : isActive(pathname, href);
        return (
          <li key={href}>
            <Link
              href={href}
              prefetch={href === "/playground/" ? false : undefined}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-12 min-w-14 flex-col items-center justify-center gap-1 font-term text-base leading-none uppercase ${
                active ? "bg-fg text-bg [text-shadow:none]" : "text-soft"
              }`}
            >
              <Icon name={icon} size={18} strokeWidth={1.75} />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
