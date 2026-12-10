import Link from "next/link";
import type { ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";
import { ButtonAnchor, ButtonLink, Eyebrow } from "@/components/ui";
import { byline, getProject } from "@/content/projects";
import { engagement, enquiryHref, type Service } from "@/content/services";
import { site } from "@/content/site";

/** Shared building blocks for /services/ and its pages (D-039). Same vocabulary as Home: rows, labels, terminal buttons. */

export const section = "mx-auto max-w-[1200px] px-4 sm:px-6";
const nn = (i: number) => String(i + 1).padStart(2, "0");

export function Breadcrumbs({ trail }: { trail: [name: string, href: string][] }) {
  const items: [string, string][] = [["Home", "/"], ...trail];
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap gap-2 font-mono text-sm text-muted">
        {items.map(([name, href], i) => (
          <li key={href} className="flex gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i === items.length - 1 ? (
              <span aria-current="page">{name}</span>
            ) : (
              <Link href={href} className="text-soft underline underline-offset-4 hover:text-fg">
                {name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Page hero: label, headline, lead, the two ways forward, and who it's for. */
export function ServiceHero({
  label,
  title,
  lead,
  audience,
  actions,
  children,
}: {
  label: string;
  title: ReactNode;
  lead: ReactNode;
  audience: string[];
  actions: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mt-8 grid items-end gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0">
        <Eyebrow>{label}</Eyebrow>
        <h1 className="rgb mt-4 max-w-[980px] font-display text-display-2 leading-[0.94] text-balance sm:text-display-1">
          {title}
        </h1>
        <p className="mt-6 max-w-[660px] text-xl leading-relaxed text-soft text-pretty">{lead}</p>
        <div className="mt-8 flex flex-wrap gap-3.5">{actions}</div>
        {children}
      </div>
      <aside aria-labelledby="for-title" className="border-t-2 border-border-strong pt-4 lg:border-t-0 lg:border-l-2 lg:pt-0 lg:pl-6">
        <h2 id="for-title" className="label">
          Who it&apos;s for
        </h2>
        <ul className="mt-3 flex flex-col gap-1 font-term text-[24px] leading-tight uppercase">
          {audience.map((a) => (
            <li key={a}>
              <span aria-hidden="true" className="text-muted">
                &gt;{" "}
              </span>
              {a}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

/** Numbered offers in a grid, each with a plain-English line. */
export function OfferList({ offers, id }: { offers: Service["offers"]; id?: string }) {
  return (
    <ol id={id} className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-x-8 gap-y-8">
      {offers.map(([title, body], i) => (
        <li key={title} className="flex flex-col gap-2 border-t-2 border-border-strong pt-3">
          <h3 className="font-term text-[26px] leading-none uppercase">
            <span aria-hidden="true" className="text-muted">
              {nn(i)}{" "}
            </span>
            {title}
          </h3>
          <p className="text-[15px] leading-relaxed text-soft">{body}</p>
        </li>
      ))}
    </ol>
  );
}

/** The process, as a log: step number and name on the left, what happens on the right. */
export function EngagementSteps({ steps = engagement }: { steps?: [string, string][] }) {
  return (
    <ol className="mt-8 border-b-2 border-border-strong">
      {steps.map(([title, body], i) => (
        <li
          key={title}
          className="grid gap-x-8 gap-y-1 border-t-2 border-border-strong px-1 py-4 sm:grid-cols-[minmax(0,260px)_minmax(0,1fr)] sm:px-3"
        >
          <span className="font-term text-[26px] leading-none uppercase">
            <span aria-hidden="true" className="text-muted">
              {nn(i)}{" "}
            </span>
            {title}
          </span>
          <span className="max-w-[640px] text-[15px] leading-relaxed text-soft">{body}</span>
        </li>
      ))}
    </ol>
  );
}

/** Case studies as rows, like the home page's selected work. */
export function CaseStudyRows({ slugs, notes = {} }: { slugs: string[]; notes?: Record<string, string> }) {
  return (
    <ol className="mt-8 border-b-2 border-border-strong">
      {slugs.map((slug, i) => {
        const p = getProject(slug);
        if (!p) throw new Error(`Unknown project: ${slug}`);
        return (
          <li key={slug} className="border-t-2 border-border-strong">
            <Link
              href={`/projects/${slug}/`}
              className="work-row grid grid-cols-[40px_minmax(0,1fr)_24px] items-start gap-x-4 gap-y-3 px-3 py-4 sm:grid-cols-[48px_minmax(0,1fr)_28px]"
            >
              <span aria-hidden="true" className="font-term text-[28px] leading-none tabular-nums">
                {nn(i)}
              </span>
              <span className="flex min-w-0 flex-col gap-1.5">
                <span className="font-display text-[clamp(16px,1.5vw,20px)] leading-tight">{p.name}</span>
                <span className="text-[15px] leading-relaxed text-soft">{notes[slug] ?? p.summary}</span>
                <span className="font-term text-[21px] leading-none text-muted uppercase">
                  [ {[p.kind, byline(p)].filter(Boolean).join(" · ")} ]
                </span>
              </span>
              <span aria-hidden="true" className="arr text-xl">
                →
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/** Primary call to action: the service's pre-filled email, plus the plain address to copy. */
export function EnquiryButton({ service, children }: { service: Service; children: ReactNode }) {
  const href = enquiryHref(service);
  return href ? <ButtonAnchor href={href}>{children}</ButtonAnchor> : <ButtonLink href="/contact/">{children}</ButtonLink>;
}

/** Closing panel on every services page: what to send, and how. */
export function EnquiryPanel({ service, title, children }: { service: Service; title: string; children: ReactNode }) {
  const id = `enquire-${service.slug}`;
  return (
    <section aria-labelledby={id} className="panel grid gap-x-12 gap-y-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
      <div className="min-w-0">
        <Eyebrow>Start a conversation</Eyebrow>
        <h2 id={id} className="rgb mt-3 font-display text-display-3 text-balance">
          {title}
        </h2>
        <p className="mt-5 max-w-[520px] text-base leading-relaxed text-soft">{children}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <EnquiryButton service={service}>Email me about it</EnquiryButton>
          {site.email && <CopyButton text={site.email} label="Copy address" />}
        </div>
        {site.email && (
          <p className="mt-4 text-sm text-muted">
            Or write to <span className="text-soft [overflow-wrap:anywhere]">{site.email}</span> from any email account.
          </p>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="label">Useful to mention</h3>
        <ul className="mt-4 flex flex-col gap-3">
          {service.enquiry.prompts.map((p) => (
            <li key={p} className="flex gap-3 text-[15px] leading-relaxed text-soft">
              <span aria-hidden="true" className="font-term text-xl leading-snug text-muted">
                &gt;
              </span>
              {p.replace(/:$/, "")}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm leading-relaxed text-muted">The email button fills these in for you as prompts.</p>
      </div>
    </section>
  );
}

/** Links to the other services, so each page can stand alone. */
export function OtherServices({ current, services }: { current: Service["slug"]; services: Service[] }) {
  return (
    <ul className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-5">
      {services
        .filter((s) => s.slug !== current)
        .map((s) => (
          <li key={s.slug}>
            <Link href={s.href} className="panel lift flex h-full flex-col gap-2 p-6">
              <span className="font-term text-[26px] leading-none uppercase">{s.name} →</span>
              <span className="text-[15px] leading-relaxed text-soft">{s.outcome}</span>
            </Link>
          </li>
        ))}
    </ul>
  );
}
