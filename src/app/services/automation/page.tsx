import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/app/shared-metadata";
import { servicesPage } from "@/app/structured-data";
import { HeroRunCard } from "@/components/hero-run-card";
import { JsonLd } from "@/components/json-ld";
import { Breadcrumbs, CaseStudyRows, EngagementSteps, EnquiryButton, EnquiryPanel, OfferList, OtherServices, ServiceHero, section } from "@/components/services";
import { ButtonLink, Eyebrow } from "@/components/ui";
import { getProject } from "@/content/projects";
import { automationExamples, automationSteps, getService, services } from "@/content/services";
import { site } from "@/content/site";
import { heroRun } from "@/features/playground/hero-run";
import { workflows } from "@/features/playground/workflows";

const path = "/services/automation/";
const title = "Business process automation for accounting firms and agencies";
const description =
  "Automate invoices, documents, reports and data entry. Workflow automation, integrations and dashboards for accounting firms, agencies and property managers, with people kept in charge.";

export const metadata: Metadata = pageMetadata(path, { title, description });

const textLink = "underline decoration-muted underline-offset-4 hover:text-fg hover:decoration-fg";

export default async function AutomationPage() {
  const service = getService("automation");
  const billing = getProject("billing-run-automation")!;
  const run = await heroRun();

  return (
    <div className="pt-10 pb-24 sm:pt-14">
      <JsonLd
        data={servicesPage(path, `${title} · ${site.name}`, description, [service], [
          ["Services", "/services/"],
          ["Automation", path],
        ])}
      />

      <header className={section}>
        <Breadcrumbs trail={[["Services", "/services/"], ["Automation", path]]} />
        <ServiceHero
          label="Services · Automation"
          title="Hand the repetitive admin to software"
          lead={
            <>
              For accounting firms, agencies, property managers and any team that re-types the same data every week. I
              automate the repetitive steps and keep people in charge of the decisions.
            </>
          }
          audience={service.audience}
          actions={
            <>
              <EnquiryButton service={service}>Discuss an automation</EnquiryButton>
              <ButtonLink href="/playground/" prefetch={false} variant="secondary">
                Try a live demo
              </ButtonLink>
            </>
          }
        >
          {billing.result && (
            <Link
              href="/projects/billing-run-automation/"
              className="work-row mt-10 grid max-w-[660px] gap-1.5 border-y-2 border-border-strong px-3 py-4"
            >
              <span className="font-term text-[21px] leading-[1.05] text-muted uppercase">
                Case study · weekly billing run at an accounting firm
              </span>
              <span className="flex flex-wrap items-baseline gap-x-4 font-term text-[36px] leading-none uppercase">
                <span className="text-muted line-through decoration-2">{billing.result.before}</span>
                <span aria-hidden="true">→</span>
                <span className="sr-only">down to</span>
                <span>{billing.result.after}</span>
              </span>
              <span className="text-[15px] leading-relaxed text-soft">
                Around 200–400 CSV invoices, {billing.result.per}.
              </span>
            </Link>
          )}
        </ServiceHero>
      </header>

      <section aria-labelledby="offers-title" className={`${section} pt-24`}>
        <Eyebrow>Services</Eyebrow>
        <h2 id="offers-title" className="mt-3 max-w-[900px] font-display text-display-3 text-balance">
          What I automate
        </h2>
        <div className="mt-10">
          <OfferList offers={service.offers} />
        </div>
      </section>

      <section aria-labelledby="examples-title" className={`${section} pt-24`}>
        <Eyebrow>Examples</Eyebrow>
        <h2 id="examples-title" className="mt-3 max-w-[900px] font-display text-display-3 text-balance">
          Processes worth automating
        </h2>
        <p className="mt-5 max-w-[640px] text-base leading-relaxed text-soft">
          Marked where I&apos;ve built it before or where there&apos;s a demo you can run. The rest are examples of
          what&apos;s possible.
        </p>
        <div className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-2">
          {automationExamples.map((group) => (
            <section key={group.audience} aria-label={group.audience}>
              <h3 className="label">{group.audience}</h3>
              <ul className="mt-3 border-b border-border">
                {group.items.map((item) => (
                  <li key={item.text} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-border py-3">
                    <span className="max-w-[460px] text-[15px] leading-relaxed text-soft">{item.text}</span>
                    {item.proof && (
                      <Link
                        href={item.proof.href}
                        prefetch={item.proof.href === "/playground/" ? false : undefined}
                        className="bracket inline-flex min-h-11 shrink-0 items-center px-1 text-fg"
                      >
                        {item.proof.label}
                        <span className="sr-only">
                          {item.proof.href === "/playground/" ? ": open the playground" : ": read the case study"}
                        </span>
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section aria-labelledby="work-title" className={`${section} pt-24`}>
        <Eyebrow>Case studies</Eyebrow>
        <h2 id="work-title" className="mt-3 max-w-[900px] font-display text-display-3 text-balance">
          Automation I&apos;ve built
        </h2>
        <CaseStudyRows slugs={service.projects} />
      </section>

      {/* A real run of the playground's invoice workflow, computed at build time, as on the home page */}
      <section aria-labelledby="demo-title" className={`${section} pt-24`}>
        <div className="panel grid items-center gap-x-12 gap-y-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
          <div className="min-w-0">
            <Eyebrow>Live demo</Eyebrow>
            <h2 id="demo-title" className="rgb mt-3 font-display text-display-3">
              See one run
            </h2>
            <p className="mt-5 max-w-[520px] text-base leading-relaxed text-soft">
              The Automation Playground runs {workflows.length} business workflows step by step in your browser, with
              synthetic data. Try it with your own PDF or email: it never leaves your device.
            </p>
            <ul className="mt-5 flex flex-col gap-2">
              {workflows.map((w) => (
                <li key={w.definition.id} className="flex gap-3 text-[15px] leading-relaxed text-soft">
                  <span aria-hidden="true" className="font-term text-xl leading-snug">
                    &gt;
                  </span>
                  <span>
                    <span className="text-fg">{w.definition.name}.</span> {w.definition.description}
                  </span>
                </li>
              ))}
            </ul>
            <ButtonLink href="/playground/" prefetch={false} className="mt-7">
              Open the playground
            </ButtonLink>
          </div>
          <div className="min-w-0">
            <HeroRunCard run={run} />
          </div>
        </div>
      </section>

      <section aria-labelledby="ai-title" className={`${section} pt-24`}>
        <Eyebrow>AI, used carefully</Eyebrow>
        <h2 id="ai-title" className="mt-3 max-w-[900px] font-display text-display-3 text-balance">
          AI where it helps, a person where it matters
        </h2>
        <div className="mt-5 max-w-[680px] space-y-4 text-base leading-relaxed text-soft">
          <p>
            AI is good at reading messy documents and emails, and sometimes wrong. I use it where it saves real time,
            behind checks, and send uncertain results to a person instead of guessing.
          </p>
          <p>
            The{" "}
            <Link href="/projects/document-intake-pipeline/" className={textLink}>
              document intake pipeline
            </Link>{" "}
            used the OpenAI API to name and route scanned files. The playground&apos;s invoice workflow shows the review
            step: when a field is uncertain, the run pauses for a person to check it.
          </p>
        </div>
      </section>

      <section id="process" aria-labelledby="process-title" className={`${section} scroll-mt-24 pt-24`}>
        <Eyebrow>How it works</Eyebrow>
        <h2 id="process-title" className="mt-3 max-w-[900px] font-display text-display-3 text-balance">
          Discovery, proposal, development, handover
        </h2>
        <EngagementSteps steps={automationSteps} />
      </section>

      <div className={`${section} pt-24`}>
        <EnquiryPanel service={service} title="Tell me the boring part of your week">
          Describe a process that eats your team&apos;s time. I&apos;ll reply with questions, and with how I&apos;d
          approach it if it&apos;s worth automating.
        </EnquiryPanel>
      </div>

      <nav aria-labelledby="other-title" className={`${section} pt-20`}>
        <h2 id="other-title" className="label">
          Other services
        </h2>
        <OtherServices current="automation" services={services} />
      </nav>
    </div>
  );
}
