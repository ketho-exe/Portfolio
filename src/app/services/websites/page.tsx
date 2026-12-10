import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/app/shared-metadata";
import { servicesPage } from "@/app/structured-data";
import { JsonLd } from "@/components/json-ld";
import { Breadcrumbs, EngagementSteps, EnquiryButton, EnquiryPanel, OfferList, OtherServices, ServiceHero, section } from "@/components/services";
import { ButtonAnchor, Eyebrow } from "@/components/ui";
import { getProject } from "@/content/projects";
import { getService, services, websiteBenefits, websiteExamples, websiteFaq, websiteSteps } from "@/content/services";
import { site } from "@/content/site";

const path = "/services/websites/";
const title = "Website design and development for small businesses";
const description =
  "Fast, mobile-friendly, accessible websites for UK small businesses, tradespeople, consultancies and independent professionals. New sites, redesigns, fixes and contact forms.";

export const metadata: Metadata = pageMetadata(path, { title, description });

const textLink = "inline-flex min-h-11 items-center text-soft underline decoration-muted underline-offset-4 hover:text-fg hover:decoration-fg";

export default function WebsitesPage() {
  const service = getService("websites");
  const source = getProject("automation-playground")?.links?.source;

  // Real website work only. There are no website-client case studies yet, so this says what exists and where.
  const evidence = [
    {
      title: "This website",
      body: "Designed and built by me as a static site with no tracking. Every page is checked by automated tests, including accessibility checks, on desktop and phone sizes. The source code is public.",
      link: source ? { href: source, label: "View the source code", external: true } : null,
    },
    {
      title: "Websites and landing pages at UPL Group",
      body: "As a developer at a multi-business group, I created websites and landing pages and customised Shopify storefronts for its businesses. Internal work, so there are no links.",
      link: { href: "/about/", label: "Experience", external: false },
    },
    {
      title: "Facilities Management App",
      body: "A larger web application for around 10 staff, co-developed in a team of two with Next.js, TypeScript and Supabase: the same stack as this site.",
      link: { href: "/projects/facilities-management-app/", label: "Read the case study", external: false },
    },
  ];

  return (
    <div className="pt-10 pb-24 sm:pt-14">
      <JsonLd
        data={servicesPage(path, `${title} · ${site.name}`, description, [service], [
          ["Services", "/services/"],
          ["Websites", path],
        ])}
      />

      <header className={section}>
        <Breadcrumbs trail={[["Services", "/services/"], ["Websites", path]]} />
        <ServiceHero
          label="Services · Websites"
          title="Websites that make it easy to get in touch"
          lead={
            <>
              For UK businesses: a clear, fast site that explains what you do, works properly on a phone and makes it easy
              for customers to contact you.
            </>
          }
          audience={service.audience}
          actions={
            <>
              <EnquiryButton service={service}>Discuss a website</EnquiryButton>
              <ButtonAnchor href="#process" variant="secondary">
                How it works
              </ButtonAnchor>
            </>
          }
        />
      </header>

      <section aria-labelledby="benefits-title" className={`${section} pt-20`}>
        <Eyebrow>What you get</Eyebrow>
        <h2 id="benefits-title" className="mt-3 max-w-[900px] font-display text-display-3 text-balance">
          A site that does its job
        </h2>
        <ul className="mt-8 grid gap-x-10 border-t-2 border-border-strong md:grid-cols-2">
          {websiteBenefits.map(([t, body]) => (
            <li key={t} className="flex gap-4 border-b border-border py-5">
              <span aria-hidden="true" className="font-term text-[26px] leading-none">
                &gt;
              </span>
              <span className="flex flex-col gap-1.5">
                <span className="font-term text-[26px] leading-none uppercase">{t}</span>
                <span className="text-[15px] leading-relaxed text-soft">{body}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="offers-title" className={`${section} pt-24`}>
        <Eyebrow>Services</Eyebrow>
        <h2 id="offers-title" className="mt-3 max-w-[900px] font-display text-display-3 text-balance">
          New sites, redesigns and fixes
        </h2>
        <div className="mt-10">
          <OfferList offers={service.offers} />
        </div>
      </section>

      <section aria-labelledby="examples-title" className={`${section} pt-24`}>
        <Eyebrow>Projects that fit</Eyebrow>
        <h2 id="examples-title" className="mt-3 max-w-[900px] font-display text-display-3 text-balance">
          The kind of work I take on
        </h2>
        <p className="mt-5 max-w-[640px] text-base leading-relaxed text-soft">
          Examples of projects that fit well. They describe kinds of work, not past clients.
        </p>
        <ul className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-5">
          {websiteExamples.map(([t, body]) => (
            <li key={t} className="panel flex flex-col gap-2 p-6">
              <h3 className="font-term text-[26px] leading-none uppercase">{t}</h3>
              <p className="text-[15px] leading-relaxed text-soft">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="evidence-title" className={`${section} pt-24`}>
        <Eyebrow>Evidence</Eyebrow>
        <h2 id="evidence-title" className="mt-3 max-w-[900px] font-display text-display-3 text-balance">
          Web work I&apos;ve done
        </h2>
        <ol className="mt-8 border-b-2 border-border-strong">
          {evidence.map((e, i) => (
            <li key={e.title} className="grid gap-x-8 gap-y-2 border-t-2 border-border-strong px-1 py-5 sm:grid-cols-[48px_minmax(0,1fr)] sm:px-3">
              <span aria-hidden="true" className="font-term text-[28px] leading-none tabular-nums max-sm:hidden">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex min-w-0 flex-col gap-1.5">
                <h3 className="font-display text-[clamp(16px,1.5vw,20px)] leading-tight">{e.title}</h3>
                <p className="max-w-[720px] text-[15px] leading-relaxed text-soft">{e.body}</p>
                {e.link &&
                  (e.link.external ? (
                    <a href={e.link.href} className={textLink} target="_blank" rel="noopener noreferrer">
                      {e.link.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <Link href={e.link.href} className={textLink}>
                      {e.link.label}
                    </Link>
                  ))}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section id="process" aria-labelledby="process-title" className={`${section} scroll-mt-24 pt-24`}>
        <Eyebrow>How it works</Eyebrow>
        <h2 id="process-title" className="mt-3 max-w-[900px] font-display text-display-3 text-balance">
          From first email to launch
        </h2>
        <EngagementSteps steps={websiteSteps} />
      </section>

      <section aria-labelledby="faq-title" className={`${section} pt-24`}>
        <Eyebrow>Questions</Eyebrow>
        <h2 id="faq-title" className="mt-3 font-display text-display-3">
          Good to know
        </h2>
        <dl className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {websiteFaq.map(([q, a]) => (
            <div key={q} className="border-t-2 border-border-strong pt-3">
              <dt className="font-term text-[26px] leading-none uppercase">{q}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-soft">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className={`${section} pt-24`}>
        <EnquiryPanel service={service} title="Let's talk about your website">
          Tell me about your business and what you&apos;d like the site to do. I&apos;ll reply with questions or a time to
          talk it through, then a written proposal if it&apos;s a good fit.
        </EnquiryPanel>
      </div>

      <nav aria-labelledby="other-title" className={`${section} pt-20`}>
        <h2 id="other-title" className="label">
          Other services
        </h2>
        <OtherServices current="websites" services={services} />
      </nav>
    </div>
  );
}
