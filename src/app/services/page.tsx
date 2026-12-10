import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/app/shared-metadata";
import { servicesPage } from "@/app/structured-data";
import { JsonLd } from "@/components/json-ld";
import { CopyButton } from "@/components/copy-button";
import { Breadcrumbs, CaseStudyRows, EngagementSteps, EnquiryButton, OfferList, ServiceHero, section } from "@/components/services";
import { ButtonAnchor, ButtonLink, Eyebrow } from "@/components/ui";
import { getProject } from "@/content/projects";
import { getService, services } from "@/content/services";
import { site } from "@/content/site";

const title = "Services: websites, automation and custom software";
const description =
  "Freelance website design and development, business process automation and custom software for UK businesses. Real case studies and a clear process from first email to handover.";

export const metadata: Metadata = pageMetadata("/services/", { title, description });

const nn = (i: number) => String(i + 1).padStart(2, "0");
const textLink = "underline decoration-muted underline-offset-4 hover:text-fg hover:decoration-fg";

export default function ServicesPage() {
  const billing = getProject("billing-run-automation")!;
  const development = getService("development");
  const source = getProject("automation-playground")?.links?.source;

  return (
    <div className="pt-10 pb-24 sm:pt-14">
      <JsonLd data={servicesPage("/services/", `${title} · ${site.name}`, description, services, [["Services", "/services/"]])} />

      <header className={section}>
        <Breadcrumbs trail={[["Services", "/services/"]]} />
        <ServiceHero
          label="Services"
          title="Software that cuts busywork"
          lead={
            <>
              I&apos;m {site.name}, a software developer. I build websites, automate repetitive admin and write custom
              software for businesses: practical, tested and documented, so it keeps working after I hand it over.
            </>
          }
          audience={["Small businesses", "Accounting firms", "Agencies", "Property management", "Startups"]}
          actions={
            <>
              <ButtonAnchor href="#enquire">Discuss a project</ButtonAnchor>
              <ButtonAnchor href="#process" variant="secondary">
                How it works
              </ButtonAnchor>
            </>
          }
        />
      </header>

      {/* The three services, as rows that lead to their pages */}
      <section aria-labelledby="services-title" className={`${section} pt-20`}>
        <Eyebrow>What I do</Eyebrow>
        <h2 id="services-title" className="mt-3 font-display text-display-3">
          Three ways I can help
        </h2>
        <ol className="mt-8 border-b-2 border-border-strong">
          {services.map((s, i) => (
            <li key={s.slug} className="border-t-2 border-border-strong">
              <Link
                href={s.href}
                className="work-row grid grid-cols-[40px_minmax(0,1fr)_24px] items-start gap-x-4 gap-y-3 px-3 py-6 sm:grid-cols-[64px_minmax(0,1fr)_28px]"
              >
                <span aria-hidden="true" className="font-term text-[36px] leading-none tabular-nums">
                  {nn(i)}
                </span>
                <span className="flex min-w-0 flex-col gap-2">
                  <span className="font-display text-display-4">{s.name}</span>
                  <span className="max-w-[680px] text-base leading-relaxed text-soft">{s.outcome}</span>
                  <span className="font-term text-[21px] leading-tight text-muted uppercase">
                    {s.offers.map(([t]) => t).join(" · ")}
                  </span>
                </span>
                <span aria-hidden="true" className="arr text-2xl">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Real figures only: from the case studies (owner's CV) */}
      <section aria-labelledby="proof-title" className={`${section} pt-20`}>
        <Eyebrow>Track record</Eyebrow>
        <h2 id="proof-title" className="mt-3 max-w-[900px] font-display text-display-3 text-balance">
          Built for real businesses
        </h2>
        <ul className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-x-8 gap-y-6 border-t-2 border-border-strong pt-5">
          {billing.result && (
            <li className="flex flex-col gap-1.5">
              <p className="font-term text-[21px] leading-[1.05] text-muted uppercase">
                Weekly billing run · was {billing.result.before.toLowerCase()}
              </p>
              <p className="font-term text-[40px] leading-none uppercase">
                <span className="sr-only">Now: </span>
                {billing.result.after}
              </p>
              <Link href="/projects/billing-run-automation/" className={`text-sm text-soft ${textLink}`}>
                Billing run case study
              </Link>
            </li>
          )}
          <li className="flex flex-col gap-1.5">
            <p className="font-term text-[21px] leading-[1.05] text-muted uppercase">Invoices prepared automatically each week</p>
            <p className="font-term text-[40px] leading-none tabular-nums">200–400</p>
            <Link href="/projects/billing-run-automation/" className={`text-sm text-soft ${textLink}`}>
              How the run works
            </Link>
          </li>
          <li className="flex flex-col gap-1.5">
            <p className="font-term text-[21px] leading-[1.05] text-muted uppercase">Staff moved off spreadsheets and paper</p>
            <p className="font-term text-[40px] leading-none tabular-nums">~10</p>
            <Link href="/projects/facilities-management-app/" className={`text-sm text-soft ${textLink}`}>
              Facilities app case study
            </Link>
          </li>
        </ul>
        <p className="mt-6 max-w-[680px] text-sm leading-relaxed text-muted">
          Figures are from my own work at an accounting firm and a multi-business group. Client work is confidential, so
          the case studies describe the approach without names, data or screenshots.
        </p>
      </section>

      {/* Software development: a section, not a page of its own (D-039). Outreach to agencies and startups links here. */}
      <section id="development" aria-labelledby="dev-title" className={`${section} scroll-mt-24 pt-24`}>
        <Eyebrow>Software development</Eyebrow>
        <h2 id="dev-title" className="mt-3 max-w-[960px] font-display text-display-3 text-balance">
          Custom software and integrations
        </h2>
        <p className="mt-5 max-w-[680px] text-base leading-relaxed text-soft">
          For businesses outgrowing spreadsheets, startups that need something built, and agencies that need another
          developer. {development.outcome}
        </p>
        <div className="mt-10">
          <OfferList offers={development.offers} />
        </div>
        <h3 className="label mt-14">The evidence</h3>
        <CaseStudyRows slugs={development.projects} />
        <ul aria-label="More technical detail" className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-base">
          {source && (
            <li>
              <a href={source} className={`inline-flex min-h-11 items-center text-soft ${textLink}`} target="_blank" rel="noopener noreferrer">
                Source code of this site
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          )}
          <li>
            <Link href="/writing/" className={`inline-flex min-h-11 items-center text-soft ${textLink}`}>
              Technical write-ups
            </Link>
          </li>
          <li>
            <Link href="/about/" className={`inline-flex min-h-11 items-center text-soft ${textLink}`}>
              Experience and skills
            </Link>
          </li>
        </ul>
        <div className="mt-8">
          <EnquiryButton service={development}>Discuss a software project</EnquiryButton>
        </div>
      </section>

      <section id="process" aria-labelledby="process-title" className={`${section} scroll-mt-24 pt-24`}>
        <Eyebrow>Working together</Eyebrow>
        <h2 id="process-title" className="mt-3 max-w-[900px] font-display text-display-3 text-balance">
          From first email to handover
        </h2>
        <p className="mt-5 max-w-[640px] text-base leading-relaxed text-soft">
          Every project is quoted on its own after we&apos;ve talked it through, so you know the scope and cost before
          anything is built.
        </p>
        <EngagementSteps />
      </section>

      <section id="enquire" aria-labelledby="enquire-title" className={`${section} scroll-mt-24 pt-24`}>
        <div className="panel p-6 sm:p-10">
          <Eyebrow>Start a conversation</Eyebrow>
          <h2 id="enquire-title" className="rgb mt-3 max-w-[900px] font-display text-display-3 text-balance">
            Tell me what you&apos;d like to change
          </h2>
          <p className="mt-5 max-w-[600px] text-base leading-relaxed text-soft">
            Pick the closest topic. Your email app opens with a few questions to answer, so I can reply with how I&apos;d
            approach it. Not sure which fits? Any of them is fine.
          </p>
          <ul className="mt-8 flex flex-wrap gap-3.5">
            {services.map((s) => (
              <li key={s.slug}>
                <EnquiryButton service={s}>{s.name}</EnquiryButton>
              </li>
            ))}
          </ul>
          {site.email && (
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-border pt-6 text-sm text-muted">
              <span>
                Or write to <span className="text-soft [overflow-wrap:anywhere]">{site.email}</span> from any account.
              </span>
              <CopyButton text={site.email} label="Copy address" />
              <ButtonLink href="/contact/" variant="ghost" className="min-h-11 px-4 text-xl">
                Other ways to reach me
              </ButtonLink>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
