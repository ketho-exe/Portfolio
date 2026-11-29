import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { pageMetadata } from "@/app/shared-metadata";
import { HeroRunCard } from "@/components/hero-run-card";
import { Icon } from "@/components/icons";
import { ButtonAnchor, ButtonLink, Eyebrow } from "@/components/ui";
import { approach } from "@/content/approach";
import { byline, getProject } from "@/content/projects";
import { site } from "@/content/site";
import { articles, readingMinutes } from "@/content/writing";
import { heroRun } from "@/features/playground/hero-run";
import { workflows } from "@/features/playground/workflows";
import { homeGraph } from "@/app/structured-data";
import { JsonLd } from "@/components/json-ld";

const article = articles[0];
const textLink = "inline-flex min-h-11 items-center text-soft underline decoration-muted underline-offset-4 hover:text-fg hover:decoration-fg";

// Figures below come from src/content (owner's CV). Don't add numbers that aren't there.
const readouts = [
  { value: "200–400", label: "CSV invoices processed automatically each week", context: "Accounting firm" },
  { value: "~10", label: "staff moved off spreadsheets and paper", context: "Facilities app" },
  { value: "10–15", label: "internal projects contributed to across the group", context: "UPL Group, 2026" },
];

const workCards = ["facilities-management-app", "document-intake-pipeline", "glide-apps-xero-integration"];

// Title: the layout default (name · role). Description: site.description.
export const metadata: Metadata = pageMetadata("/");

/** Stagger index for the hero's one entrance. */
const d = (n: number) => ({ "--d": n }) as CSSProperties;

export default async function Home() {
  const billing = getProject("billing-run-automation")!;
  const run = await heroRun();

  return (
    <>
      <JsonLd data={homeGraph()} />
      {/* Hero: text beside a real run of the invoice workflow, over a faint grid and glow */}
      <div className="relative isolate">
        <div aria-hidden="true" className="hero-backdrop" />
        <section
          aria-labelledby="hero-title"
          className="mx-auto grid max-w-[1200px] items-center gap-x-14 gap-y-10 px-4 pt-10 pb-10 sm:px-6 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:pb-12"
        >
          <div className="min-w-0">
            {/* The name and profession lead the one h1, so they're the page's main heading text. */}
            <h1 id="hero-title">
              <span className="pop block font-mono text-sm text-soft">
                {site.name} · Software developer<span className="sr-only">:</span>
              </span>{" "}
              <span
                style={d(1)}
                className="pop mt-5 block font-display text-[clamp(42px,5.5vw,76px)] leading-[0.98] tracking-[-0.045em]"
              >
                Software that{" "}<br className="hidden sm:inline" />cuts <em className="not-italic text-accent">busywork.</em>
              </span>
            </h1>
            <p style={d(2)} className="pop mt-6 max-w-[540px] text-lg leading-relaxed text-soft">
              I build internal web apps, automate repetitive work and connect the tools teams already use.
            </p>
            <div style={d(3)} className="pop mt-8 flex flex-wrap gap-3">
              <ButtonAnchor href="#work">
                Explore my work
                <Icon name="arrowRight" size={16} strokeWidth={1.5} />
              </ButtonAnchor>
              <ButtonLink href="/playground/" prefetch={false} variant="secondary">
                Try the playground
              </ButtonLink>
            </div>
          </div>
          <div style={d(4)} className="pop min-w-0">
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
        </section>
      </div>

      {/* Highlights: the billing result first */}
      <section
        aria-labelledby="highlights-title"
        className="mx-auto grid max-w-[1200px] gap-4 px-4 pb-14 sm:px-6 lg:pb-20"
      >
        <h2 id="highlights-title" className="sr-only">
          Highlights
        </h2>
        {billing.result && (
          <figure className="m-0 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-border py-6 sm:py-8">
            <p className="font-display text-display-3 leading-none text-accent">
              <span className="sr-only">After: </span>
              {billing.result.after}
            </p>
            <figcaption className="text-sm leading-relaxed text-soft">
              <strong className="block text-base text-fg">Weekly billing run</strong>
              <span>Before automation: {billing.result.before.toLowerCase()} per run at an accounting firm.</span>
            </figcaption>
          </figure>
        )}
        <dl className="panel m-0 grid rounded-card sm:grid-cols-3">
          {readouts.map((r) => (
            <div key={r.value} className="flex flex-1 flex-col justify-center border-t border-border px-5 py-4 first:border-t-0 sm:border-t-0 sm:border-l sm:first:border-l-0">
              <dt className="order-2 mt-2 text-base leading-snug text-soft">
                {r.label}
                <span className="block font-mono text-xs text-muted">{r.context}</span>
              </dt>
              <dd className="order-1 font-display text-display-5 leading-none tabular-nums">{r.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Selected work: the hero's "Explore my work" jumps here (scroll-padding clears the sticky header). */}
      <section id="work" aria-labelledby="work-title" className="mx-auto max-w-[1200px] px-4 pb-28 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <Eyebrow>Selected work</Eyebrow>
            <h2 id="work-title" className="mt-3 font-display text-display-3 leading-none">
              Shipped for real businesses
            </h2>
          </div>
          <Link href="/projects/" className="inline-flex min-h-11 items-center gap-2 text-soft hover:text-fg">
            All projects
            <Icon name="chevronRight" size={16} strokeWidth={1.5} />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4">
          {workCards.map((slug) => {
            const p = getProject(slug)!;
            return (
              <Link key={slug} href={`/projects/${slug}/`} className="panel lift flex flex-col gap-2 rounded-card p-5">
                <span className="font-mono text-xs text-muted">{byline(p)}</span>
                <span className="text-lg font-semibold tracking-[-0.01em]">{p.name}</span>
                <span className="text-sm leading-relaxed text-soft">{p.summary}</span>
                <span className="mt-auto pt-2 font-mono text-xs text-muted">{p.technologies.slice(0, 4).join(" · ")}</span>
              </Link>
            );
          })}
          <Link
            href={`/projects/${billing.slug}/`}
            className="panel lift col-span-full flex flex-wrap items-end justify-between gap-6 rounded-card p-6"
          >
            <span className="min-w-0 flex-[999_1_520px]">
              <span className="block font-mono text-xs text-muted">
                Cover story · Automation · {billing.periodShort ?? billing.period}
              </span>
              <span className="mt-3 block font-display text-display-5 leading-[1.05]">{billing.headline}</span>
              <span className="mt-3 block max-w-[620px] text-base leading-relaxed text-soft">
                The weekly invoice run at an accounting firm, prepared from CSV. As its sole automation developer, I
                automated it end to end.
              </span>
            </span>
            <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control border border-border-strong px-4 font-medium">
              Read the case study
              <Icon name="chevronRight" size={16} strokeWidth={1.5} />
            </span>
          </Link>
        </div>
      </section>

      {/* Blog (URL stays /writing/) */}
      <section aria-labelledby="blog-title" className="mx-auto max-w-[1200px] px-4 pb-32 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <Eyebrow>Blog</Eyebrow>
            <h2 id="blog-title" className="mt-3 font-display text-display-3 leading-none">
              How the workflows work
            </h2>
          </div>
          <Link href="/writing/" className="inline-flex min-h-11 items-center gap-2 text-soft hover:text-fg">
            All blog posts
            <Icon name="chevronRight" size={16} strokeWidth={1.5} />
          </Link>
        </div>
        <ul className="mt-8 grid gap-4">
          {articles.map((a) => (
            <li key={a.slug}>
              <Link
                href={`/writing/${a.slug}/`}
                className="panel lift flex flex-wrap items-end justify-between gap-6 rounded-card p-6 sm:p-8"
              >
                <span className="min-w-0 flex-[999_1_520px]">
                  <span className="block font-mono text-xs text-muted">
                    {a.topics.slice(0, 3).join(" · ")} · {readingMinutes(a)} min read
                  </span>
                  <span className="mt-3 block font-serif text-display-5 leading-[1.05]">{a.title}</span>
                  <span className="mt-3 block max-w-[680px] text-base leading-relaxed text-soft">{a.description}</span>
                </span>
                <span className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-control border border-border-strong px-5 font-medium">
                  Read the article
                  <Icon name="chevronRight" size={16} strokeWidth={1.5} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Approach */}
      <section aria-labelledby="approach-title" className="mx-auto max-w-[1200px] px-4 pb-32 sm:px-6">
        <Eyebrow>How I work</Eyebrow>
        <h2 id="approach-title" className="mt-3 max-w-[760px] font-serif text-display-3 leading-none">
          From the problem to software that keeps working
        </h2>
        <ol className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(176px,1fr))] gap-x-4 gap-y-8">
          {approach.map(([title, body], i) => (
            <li key={title} className="border-t border-border-strong pt-6">
              <span className="block font-mono text-xs text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-2 block text-lg font-medium">{title}</span>
              <span className="mt-2 block text-sm leading-relaxed text-soft">{body}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Playground */}
      <section aria-labelledby="pg-title" className="mx-auto max-w-[1200px] px-4 pb-32 sm:px-6">
        <div className="panel grid overflow-hidden rounded-card lg:grid-cols-[minmax(0,1fr)_440px]">
          <div className="min-w-0 p-6 sm:p-12">
            <Eyebrow>Personal project · live</Eyebrow>
            <h2 id="pg-title" className="mt-3 font-serif text-display-3 leading-none">
              Don&apos;t read about it. Run it.
            </h2>
            <p className="mt-6 max-w-[520px] text-lg leading-relaxed text-soft">
              Three business workflows execute step by step in your browser. Drop in your own PDF or email; it never
              leaves your device.
            </p>
            <ButtonLink href="/playground/" prefetch={false} className="mt-8">
              Open the playground
            </ButtonLink>
          </div>
          <ul
            aria-label="Workflows in the playground"
            className="flex min-w-0 flex-col justify-center border-border bg-code p-6 max-lg:border-t sm:p-12 lg:border-l"
          >
            {workflows.map((wf) => (
              <li key={wf.definition.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-border py-4 first:border-t-0">
                <span className="text-lg">{wf.definition.name}</span>
                <span className="shrink-0 font-mono text-xs text-muted tabular-nums">
                  {wf.definition.nodes.length} steps · {wf.samples.length} samples
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Call to action */}
      <section aria-labelledby="cta-title" className="mx-auto max-w-[1200px] px-4 pb-24 text-center sm:px-6">
        <h2 id="cta-title" className="mx-auto max-w-[900px] font-serif text-display-2 leading-[0.96]">
          Got a process stuck in spreadsheets?
        </h2>
        <p className="mx-auto mt-6 max-w-[520px] text-lg leading-relaxed text-soft">
          Tell me how it works today. I&apos;ll tell you how I&apos;d approach it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/contact/">Get in touch</ButtonLink>
          <ButtonLink href="/about/" variant="secondary">
            More about me
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
