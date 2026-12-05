import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { pageMetadata } from "@/app/shared-metadata";
import { HeroRunCard } from "@/components/hero-run-card";
import { ButtonAnchor, ButtonLink, Eyebrow } from "@/components/ui";
import { approach } from "@/content/approach";
import { byline, getProject, projects } from "@/content/projects";
import { site } from "@/content/site";
import { articles, readingMinutes } from "@/content/writing";
import { heroRun } from "@/features/playground/hero-run";
import { workflows } from "@/features/playground/workflows";
import { homeGraph } from "@/app/structured-data";
import { JsonLd } from "@/components/json-ld";

const article = articles[0];
const textLink = "inline-flex min-h-11 items-center text-soft underline decoration-muted underline-offset-4 hover:text-fg hover:decoration-fg";
const bracketLink = "bracket glitch inline-flex min-h-11 items-center text-soft hover:text-fg";
const section = "mx-auto max-w-[1200px] px-4 sm:px-6";

// Figures below come from src/content (owner's CV). Don't add numbers that aren't there.
const readouts = [
  { value: "200–400", label: "CSV invoices processed automatically each week", context: "Accounting firm" },
  { value: "~10", label: "staff moved off spreadsheets and paper", context: "Facilities app" },
  { value: "10–15", label: "internal projects contributed to across the group", context: "UPL Group, 2026" },
];

const workRows = ["billing-run-automation", "facilities-management-app", "document-intake-pipeline", "glide-apps-xero-integration"];

// Every technology named in the projects, once each, for the ribbon.
const technologies = [...new Set(projects.flatMap((p) => p.technologies))].join(" / ");

const nn = (i: number) => String(i + 1).padStart(2, "0");

// Title: the layout default (name · role). Description: site.description.
export const metadata: Metadata = pageMetadata("/");

/** Entrance delay for the hero's paragraph, buttons and run card. */
const delay = (s: number) => ({ "--delay": `${s}s` }) as CSSProperties;

/**
 * One headline word in its own mask; the inner span rises in (words staggered 80ms from 0.10s).
 * Wrapped here, at render time, so no client code splits the text.
 */
function Word({ i, children }: { i: number; children: ReactNode }) {
  return (
    <span className="word">
      <span style={{ "--wd": `${0.1 + i * 0.08}s` } as CSSProperties}>{children}</span>
    </span>
  );
}

export default async function Home() {
  const billing = getProject("billing-run-automation")!;
  const run = await heroRun();

  return (
    <>
      <JsonLd data={homeGraph()} />
      {/* Hero: the headline across the page, then the text beside a real run of the invoice workflow */}
      <section aria-labelledby="hero-title" className={`${section} pt-10 pb-16 sm:pt-16 lg:pb-24`}>
        {/* The name and profession lead the one h1, so they're the page's main heading text. */}
        <h1 id="hero-title">
          <span className="block font-mono text-[13px] tracking-[-0.02em] text-soft uppercase">
            <span aria-hidden="true" className="text-accent">
              [01]{" "}
            </span>
            {site.name} · Software developer<span className="sr-only">:</span>
          </span>{" "}
          <span className="rgb mt-6 block font-display text-[clamp(56px,8.4vw,132px)] leading-[0.92] tracking-[-0.035em]">
            <Word i={0}>Software</Word> <Word i={1}>that</Word>
            <br className="hidden sm:inline" /> <Word i={2}>cuts</Word>{" "}
            <Word i={3}>
              <em className="text-accent not-italic">busywork.</em>
            </Word>
          </span>
        </h1>

        <div className="mt-10 grid items-start gap-x-14 gap-y-12 sm:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)]">
          <div className="min-w-0">
            <p style={delay(0.5)} className="pop max-w-[540px] text-xl leading-relaxed text-soft">
              I build internal web apps, automate repetitive work and connect the tools teams already use.
            </p>
            <div style={delay(0.6)} className="pop mt-8 flex flex-wrap gap-3">
              <ButtonAnchor href="#work" roll>
                Explore my work <span aria-hidden="true">↓</span>
              </ButtonAnchor>
              <ButtonLink href="/playground/" prefetch={false} variant="ghost" roll>
                Try the playground
              </ButtonLink>
            </div>
          </div>
          <div style={delay(0.7)} className="pop min-w-0">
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

      {/* Highlights: the billing result first, then the other figures from the CV */}
      <section aria-labelledby="highlights-title" className={`${section} pb-8`}>
        <h2 id="highlights-title" className="sr-only">
          Highlights
        </h2>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-x-8 gap-y-10 border-t border-border pt-8">
          {billing.result && (
            <li>
              <p className="label">Result</p>
              <p className="rgb mt-4 font-display text-[clamp(60px,6vw,72px)] leading-none text-accent">
                <span className="sr-only">After: </span>
                {billing.result.after}
              </p>
              <p className="mt-4 text-base leading-snug text-soft">
                Weekly billing run, down from {billing.result.before.toLowerCase()} per run at an accounting firm.
              </p>
            </li>
          )}
          {readouts.map((r) => (
            <li key={r.value}>
              <p className="label">{r.context}</p>
              <p className="rgb mt-4 font-display text-[clamp(60px,6vw,72px)] leading-none tabular-nums">{r.value}</p>
              <p className="mt-4 text-base leading-snug text-soft">{r.label}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Diagonal ribbon: every technology from the projects, as a marquee. The projects list them too. */}
      <div aria-hidden="true" className="overflow-hidden py-14 sm:py-20">
        <div className="-mx-[5vw] -rotate-[2.5deg] bg-accent py-3 text-accent-fg">
          <div className="ribbon-track font-mono text-[15px] font-medium tracking-[-0.02em] whitespace-nowrap uppercase">
            <span className="pr-[1ch]">{technologies} /</span>
            <span className="pr-[1ch]">{technologies} /</span>
          </div>
        </div>
      </div>

      {/* Selected work: the hero's "Explore my work" jumps here (scroll-padding clears the sticky header). */}
      <section id="work" aria-labelledby="work-title" className={`${section} pb-28`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <Eyebrow>Selected work</Eyebrow>
            <h2 id="work-title" className="mt-4 font-display text-display-3 leading-none">
              Shipped for real businesses
            </h2>
          </div>
          <Link href="/projects/" className={bracketLink}>
            All projects →
          </Link>
        </div>

        <ol className="mt-10 border-t border-border-strong">
          {workRows.map((slug, i) => {
            const p = getProject(slug)!;
            return (
              <li key={slug} className="border-b border-border">
                <Link
                  href={`/projects/${slug}/`}
                  className="work-row grid items-baseline gap-x-8 gap-y-3 py-7 sm:py-9 md:grid-cols-[40px_minmax(0,1fr)_minmax(0,340px)]"
                >
                  <span aria-hidden="true" className="font-mono text-[13px] text-muted tabular-nums">
                    {nn(i)}
                  </span>
                  <span className="min-w-0 overflow-x-clip">
                    <span className="work-name block font-display text-[clamp(36px,4.4vw,64px)] leading-[0.95] text-muted">
                      {p.name}
                    </span>
                  </span>
                  <span className="block">
                    <span className="block font-mono text-[13px] tracking-[-0.02em] text-accent uppercase">{byline(p) || p.kind}</span>
                    <span className="work-summary mt-2 block text-sm leading-relaxed text-fg">{p.summary}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Blog (URL stays /writing/) */}
      <section aria-labelledby="blog-title" className={`${section} pb-28`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <Eyebrow>Blog</Eyebrow>
            <h2 id="blog-title" className="mt-4 font-display text-display-3 leading-none">
              How the workflows work
            </h2>
          </div>
          <Link href="/writing/" className={bracketLink}>
            All blog posts →
          </Link>
        </div>
        <ul className="mt-10 border-t border-border-strong">
          {articles.map((a) => (
            <li key={a.slug} className="border-b border-border">
              <Link
                href={`/writing/${a.slug}/`}
                className="work-row grid items-end gap-x-10 gap-y-4 py-8 md:grid-cols-[minmax(0,1fr)_auto]"
              >
                <span className="min-w-0 overflow-x-clip">
                  <span className="block font-mono text-[13px] tracking-[-0.02em] text-muted uppercase">
                    {a.topics.slice(0, 3).join(" · ")} · {readingMinutes(a)} min read
                  </span>
                  <span className="work-name mt-3 block font-display text-display-4 leading-none text-muted">{a.title}</span>
                  <span className="work-summary mt-3 block max-w-[680px] text-base leading-relaxed text-fg">{a.description}</span>
                </span>
                <span className="bracket inline-flex min-h-11 shrink-0 items-center text-soft">Read the article →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Approach */}
      <section aria-labelledby="approach-title" className={`${section} pb-28`}>
        <Eyebrow>How I work</Eyebrow>
        <h2 id="approach-title" className="mt-4 max-w-[760px] font-display text-display-3 leading-none">
          From the problem to software that keeps working
        </h2>
        <ol className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-x-3 gap-y-8">
          {approach.map(([title, body], i) => (
            <li key={title} className="border-t border-border-strong pt-5">
              <span className="block font-mono text-[13px] text-accent tabular-nums">{nn(i)}</span>
              <span className="mt-3 block text-lg font-medium">{title}</span>
              <span className="mt-2 block text-sm leading-relaxed text-soft">{body}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Playground */}
      <section aria-labelledby="pg-title" className={`${section} pb-28`}>
        <div className="panel grid overflow-hidden rounded-stage lg:grid-cols-[minmax(0,1fr)_440px]">
          <div className="min-w-0 p-6 sm:p-12">
            <Eyebrow>Personal project · live</Eyebrow>
            <h2 id="pg-title" className="rgb mt-4 font-display text-display-3 leading-none">
              Don&apos;t read about it. Run it.
            </h2>
            <p className="mt-6 max-w-[520px] text-lg leading-relaxed text-soft">
              Three business workflows execute step by step in your browser. Drop in your own PDF or email; it never
              leaves your device.
            </p>
            <ButtonLink href="/playground/" prefetch={false} className="mt-8" roll>
              Open the playground
            </ButtonLink>
          </div>
          <ul
            aria-label="Workflows in the playground"
            className="flex min-w-0 flex-col justify-center border-border bg-code p-6 font-mono max-lg:border-t sm:p-12 lg:border-l"
          >
            {workflows.map((wf) => (
              <li key={wf.definition.id} className="border-t border-dashed border-border py-4 first:border-t-0">
                <span className="block text-base text-fg">
                  <span aria-hidden="true" className="text-accent">
                    &gt;{" "}
                  </span>
                  {wf.definition.id}
                </span>
                <span className="mt-1 block pl-[2ch] text-xs text-muted tabular-nums">
                  {wf.definition.name} · {wf.definition.nodes.length} steps · {wf.samples.length} samples
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Call to action */}
      <section aria-labelledby="cta-title" className={`${section} pb-24 text-center`}>
        <h2 id="cta-title" className="rgb mx-auto max-w-[1000px] font-display text-[clamp(52px,7.5vw,120px)] leading-[0.94] text-balance">
          Got a process stuck in <em className="text-accent not-italic">spreadsheets?</em>
        </h2>
        <p className="mx-auto mt-8 max-w-[520px] text-lg leading-relaxed text-soft">
          Tell me how it works today. I&apos;ll tell you how I&apos;d approach it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/contact/" roll>
            Get in touch
          </ButtonLink>
          <ButtonLink href="/about/" variant="ghost" roll>
            More about me
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
