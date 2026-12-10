import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/app/shared-metadata";
import { HeroRunCard } from "@/components/hero-run-card";
import { ButtonAnchor, ButtonLink, Eyebrow } from "@/components/ui";
import { approach } from "@/content/approach";
import { byline, getProject, projects } from "@/content/projects";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { articles, readingMinutes } from "@/content/writing";
import { heroRun } from "@/features/playground/hero-run";
import { workflows } from "@/features/playground/workflows";
import { homeGraph } from "@/app/structured-data";
import { JsonLd } from "@/components/json-ld";
import { BootScreen } from "@/components/boot-screen";
import { rv } from "@/components/reveal";

const article = articles[0];
const textLink = "inline-flex min-h-11 items-center text-soft underline decoration-muted underline-offset-4 hover:text-fg hover:decoration-fg";
const bracketLink = "bracket inline-flex min-h-11 items-center px-1 text-soft";
const section = "mx-auto max-w-[1200px] px-4 sm:px-6";

// Figures below come from src/content (owner's CV). Don't add numbers that aren't there.
const readouts = [
  { value: "200–400", label: "CSV invoices automated each week", context: "Accounting firm" },
  { value: "~10", label: "staff moved off spreadsheets and paper", context: "Facilities app" },
  { value: "10–15", label: "internal projects contributed to", context: "UPL Group, 2026" },
];

const workRows = ["billing-run-automation", "facilities-management-app", "document-intake-pipeline", "glide-apps-xero-integration"];

// Every technology named in the projects, once each, for the ribbon.
const technologies = [...new Set(projects.flatMap((p) => p.technologies))].join(" / ");

const nn = (i: number) => String(i + 1).padStart(2, "0");

// Title: the layout default (name · role). Description: site.description.
export const metadata: Metadata = pageMetadata("/");

export default async function Home() {
  const billing = getProject("billing-run-automation")!;
  const run = await heroRun();
  const [first, last] = site.name.split(" ");

  return (
    <>
      <JsonLd data={homeGraph()} />
      <BootScreen />
      {/* Hero: name, positioning, services, the figures, then the two ways in. Each step reveals in order after the
          boot screen (.rv). */}
      <section aria-labelledby="hero-title" className={`${section} pt-8 pb-10 sm:pt-12`}>
        <h1 id="hero-title" style={rv(0.7)} className="rv rgb font-display text-[clamp(44px,min(9vw,14vh),132px)] leading-[0.86]">
          <span className="block">{first}</span> <span className="block pl-[14%]">{last}</span>
        </h1>
        <div style={rv(0.85)} className="rv mt-4 flex items-center gap-6">
          <svg aria-hidden="true" viewBox="0 0 300 40" preserveAspectRatio="none" className="h-8 min-w-[60px] flex-1">
            <polyline
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              points="0,30 20,30 28,8 36,34 48,20 70,22 82,6 92,36 110,24 140,26 150,12 160,30 190,18 220,20 230,4 240,34 262,24 300,24"
            />
          </svg>
          <p className="font-display text-[clamp(15px,1.6vw,22px)] leading-tight">{site.headline}</p>
        </div>
        <ul
          aria-label="Services"
          style={rv(0.95)}
          className="rv mt-8 flex flex-wrap gap-x-8 gap-y-2 font-display text-[clamp(13px,1.1vw,15px)] leading-snug"
        >
          {site.tagline.split(" · ").map((t) => (
            <li key={t}>
              <span aria-hidden="true">● </span>
              {t}
            </li>
          ))}
        </ul>

        {/* Highlights: the billing result first, then the other figures from the CV */}
        <section aria-labelledby="highlights-title" style={rv(1.05)} className="rv mt-10">
          <h2 id="highlights-title" className="sr-only">
            Highlights
          </h2>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(190px,100%),1fr))] gap-x-8 gap-y-6 border-t-2 border-border-strong pt-5">
            {billing.result && (
              <li className="flex flex-col gap-1.5">
                <p className="font-term text-[21px] leading-[1.05] text-muted uppercase">Weekly billing run · was {billing.result.before.toLowerCase()}</p>
                <p className="font-term text-[40px] leading-none uppercase">
                  <span className="sr-only">After: </span>
                  {billing.result.after}
                </p>
              </li>
            )}
            {readouts.map((r) => (
              <li key={r.value} className="flex flex-col gap-1.5">
                <p className="font-term text-[21px] leading-[1.05] text-muted uppercase">
                  {r.label} · {r.context}
                </p>
                <p className="font-term text-[40px] leading-none tabular-nums">{r.value}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* "Work with me" leads to the services (D-039); the other two are the ways to check the work first. */}
        <div style={rv(1.15)} className="rv mt-10 flex flex-wrap gap-3.5">
          <ButtonLink href="/services/">Work with me</ButtonLink>
          <ButtonAnchor href="#work" variant="secondary">
            View work
          </ButtonAnchor>
          <ButtonLink href="/playground/" prefetch={false} variant="secondary">
            Run the playground
          </ButtonLink>
        </div>
      </section>

      <div style={rv(1.25)} className="rv">
      {/* Diagonal ribbon: every technology from the projects, as a marquee. The projects list them too. */}
      <div aria-hidden="true" className="overflow-hidden py-12 sm:py-16">
        <div className="-mx-[5vw] -rotate-[2deg] bg-fg py-2 text-bg [text-shadow:none]">
          <div className="ribbon-track font-term text-[24px] leading-none whitespace-nowrap uppercase">
            <span className="pr-[1ch]">{technologies} /</span>
            <span className="pr-[1ch]">{technologies} /</span>
          </div>
        </div>
      </div>

      {/* Selected work: the hero's "View work" jumps here (scroll-padding clears the sticky header). */}
      <section id="work" aria-labelledby="work-title" className={`${section} pb-24`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <Eyebrow>Selected work</Eyebrow>
            <h2 id="work-title" className="mt-3 font-display text-display-3">
              Shipped for real businesses
            </h2>
          </div>
          <Link href="/projects/" className={bracketLink}>
            All projects →
          </Link>
        </div>

        <ol className="mt-8 border-b-2 border-border-strong">
          {workRows.map((slug, i) => {
            const p = getProject(slug)!;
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
                    <span className="text-[15px] leading-relaxed text-soft">{p.summary}</span>
                    <span className="font-term text-[21px] leading-none text-muted uppercase">[ {byline(p) || p.kind} ]</span>
                  </span>
                  <span aria-hidden="true" className="arr text-xl">
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Services (D-039): the three ways to hire me, each leading to its page or section */}
      <section aria-labelledby="services-title" className={`${section} pb-24`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <Eyebrow>Services</Eyebrow>
            <h2 id="services-title" className="mt-3 font-display text-display-3">
              Hire me for
            </h2>
          </div>
          <Link href="/services/" className={bracketLink}>
            All services →
          </Link>
        </div>
        <ul className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-5">
          {services.map((s, i) => (
            <li key={s.slug}>
              <Link href={s.href} className="panel lift flex h-full flex-col gap-3 p-6">
                <span className="font-term text-[26px] leading-none uppercase">
                  <span aria-hidden="true" className="text-muted">
                    {nn(i)}{" "}
                  </span>
                  {s.name} →
                </span>
                <span className="text-[15px] leading-relaxed text-soft">{s.outcome}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Blog (URL stays /writing/) */}
      <section aria-labelledby="blog-title" className={`${section} pb-24`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <Eyebrow>Blog</Eyebrow>
            <h2 id="blog-title" className="mt-3 font-display text-display-3">
              How the workflows work
            </h2>
          </div>
          <Link href="/writing/" className={bracketLink}>
            All blog posts →
          </Link>
        </div>
        <ul className="mt-8 border-b-2 border-border-strong">
          {articles.map((a) => (
            <li key={a.slug} className="border-t-2 border-border-strong">
              <Link
                href={`/writing/${a.slug}/`}
                className="work-row grid grid-cols-[minmax(0,1fr)_24px] items-start gap-x-4 px-3 py-5 sm:grid-cols-[minmax(0,1fr)_28px]"
              >
                <span className="flex min-w-0 flex-col gap-2">
                  <span className="font-term text-[21px] leading-none text-muted uppercase">
                    {a.topics.slice(0, 3).join(" · ")} · {readingMinutes(a)} min read
                  </span>
                  <span className="font-display text-display-6">{a.title}</span>
                  <span className="max-w-[680px] text-[15px] leading-relaxed text-soft">{a.description}</span>
                </span>
                <span aria-hidden="true" className="arr text-xl">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Approach */}
      <section aria-labelledby="approach-title" className={`${section} pb-24`}>
        <Eyebrow>How I work</Eyebrow>
        <h2 id="approach-title" className="mt-3 max-w-[900px] font-display text-display-3">
          From the problem to software that keeps working
        </h2>
        <ol className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] gap-x-8 gap-y-6">
          {approach.map(([title, body], i) => (
            <li key={title} className="flex flex-col gap-1.5 border-t-2 border-border-strong pt-3">
              <span className="font-term text-[26px] leading-none uppercase">
                <span aria-hidden="true">{nn(i)} </span>
                {title}
              </span>
              <span className="text-[15px] leading-relaxed text-soft">{body}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Playground: a real run of the invoice workflow (engine output at build time) beside the way in */}
      <section aria-labelledby="pg-title" className={`${section} pb-24`}>
        <div className="panel grid items-center gap-x-12 gap-y-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
          <div className="min-w-0">
            <Eyebrow>Personal project · live</Eyebrow>
            <h2 id="pg-title" className="rgb mt-3 font-display text-display-3">
              Don&apos;t read about it. Run it.
            </h2>
            <p className="mt-5 max-w-[520px] text-base leading-relaxed text-soft">
              {workflows.length} business workflows execute step by step in your browser. Drop in your own PDF or
              email; it never leaves your device.
            </p>
            <ButtonLink href="/playground/" prefetch={false} className="mt-7">
              Open the playground
            </ButtonLink>
          </div>
          <div className="min-w-0">
            <HeroRunCard run={run} />
            {/* From the demo to the explanation and the work it's modelled on. */}
            <ul aria-label="About this run" className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
              <li>
                <Link href={`/writing/${article.slug}/`} className={textLink}>
                  How the invoice fields are extracted
                </Link>
              </li>
              <li>
                <Link href="/projects/document-intake-pipeline/" className={textLink}>
                  The document intake work it recreates
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section aria-labelledby="cta-title" className={`${section} pb-16 text-center`}>
        <h2 id="cta-title" className="rgb mx-auto max-w-[1000px] font-display text-display-2 text-balance">
          Got a process stuck in <em className="hl not-italic">spreadsheets?</em>
        </h2>
        <p className="mx-auto mt-6 max-w-[560px] text-base leading-relaxed text-soft">
          Tell me how it works today. I&apos;ll tell you how I&apos;d approach it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3.5">
          <ButtonLink href="/contact/">Get in touch</ButtonLink>
          <ButtonLink href="/services/" variant="secondary">
            See services
          </ButtonLink>
          <ButtonLink href="/about/" variant="ghost">
            More about me
          </ButtonLink>
        </div>
      </section>
      </div>
    </>
  );
}
