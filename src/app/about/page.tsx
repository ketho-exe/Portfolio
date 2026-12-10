import type { Metadata } from "next";
import { pageMetadata } from "@/app/shared-metadata";
import { profilePage } from "@/app/structured-data";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { RolePoints } from "@/components/role-points";
import { buttonClass, Container, Eyebrow, SectionHeading } from "@/components/ui";
import { approach } from "@/content/approach";
import { education, experience, languages } from "@/content/experience";
import { site } from "@/content/site";
import { skillGroups } from "@/content/skills";

export const metadata: Metadata = pageMetadata("/about/", {
  title: `About ${site.name}, software developer`,
  absolute: true,
  description: `${site.name} is a software developer and automation specialist building business apps, workflow automation and integrations. Experience, skills and case studies.`,
});

// Case studies that back up the bio, in the order a reader would want them.
const proof = [
  ["/projects/billing-run-automation/", "Weekly billing run automation", "Automating a recurring billing run from CSV invoice files"],
  ["/projects/facilities-management-app/", "Facilities management app", "Next.js, TypeScript and Supabase, replacing spreadsheets and paper"],
  ["/projects/document-intake-pipeline/", "OCR document intake pipeline", "Naming, routing and storing scanned documents automatically"],
  ["/projects/automation-playground/", "Automation Playground", "A typed workflow engine you can run in the browser"],
] as const;

// "English (fluent)" → "English · fluent"
const spoken = languages.map((l) => l.replace(/ \((.+)\)$/, " · $1"));

export default function AboutPage() {
  return (
    <Container wide className="pt-16 pb-24">
      <JsonLd data={profilePage()} />
      <div className="flex flex-wrap items-start gap-x-16 gap-y-10">
        <div className="min-w-0 flex-[999_1_600px]">
          <Eyebrow>About</Eyebrow>
          <h1 className="rgb mt-4 font-serif text-display-2 leading-[0.98] text-balance">
            I&apos;m {site.name}, a software developer
          </h1>
          <p className="mt-5 max-w-[640px] font-serif text-display-6 leading-tight text-fg">
            Practical software, built to be understood and maintained.
          </p>
          <div className="mt-8 max-w-[640px] space-y-4 text-lg leading-relaxed text-soft">
            <p>
              I build business applications, automate workflows and integrate different software systems. Since 2024
              I&apos;ve done that at an accounting firm, as its sole automation developer, and as a low-code and
              software developer at UPL Group.
            </p>
            <p>
              My experience spans low-code development, web technologies, databases, APIs and AI-assisted software
              development. I&apos;ve worked on internal business systems, financial workflows and operational tools,
              turning manual processes into digital solutions.
            </p>
            <p>
              I&apos;m particularly interested in application development, automation and building practical software
              that solves real-world problems.
            </p>
          </div>
          <nav aria-labelledby="proof-title" className="mt-10 max-w-[640px]">
            <h2 id="proof-title" className="label">
              The work behind this
            </h2>
            <ul className="mt-3 border-t border-border">
              {proof.map(([href, label, body]) => (
                <li key={href} className="border-b border-border">
                  <Link href={href} className="group flex min-h-14 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                    <span className="font-medium underline decoration-muted underline-offset-4 group-hover:decoration-fg">{label}</span>
                    <span className="text-sm text-soft">{body}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-soft">
              Or read{" "}
              <Link
                href="/writing/"
                className="inline-flex min-h-6 items-center text-fg underline decoration-muted underline-offset-4 hover:decoration-fg"
              >
                technical notes on how the playground&apos;s workflows work
              </Link>
              .
            </p>
          </nav>
        </div>
        <aside aria-label="At a glance" className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
          <dl className="panel rounded-card px-5 py-2">
            {[
              ["Role", site.role],
              ["Languages", languages.map((l) => l.replace(/ \(.+\)$/, "")).join(", ")],
              ["Internal projects", "~10–15 at UPL Group"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-border py-3 last:border-b-0">
                <dt className="font-mono text-xs text-muted">{k}</dt>
                <dd className="text-right text-base">{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>

      <section aria-labelledby="exp-title" className="mt-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Experience" title="Where I've worked" id="exp-title" />
          {site.cvUrl && (
            <a
              href={site.cvUrl}
              download
              className="inline-flex min-h-11 items-center gap-2 rounded-control border border-border-strong px-4 text-base font-medium transition-colors hover:bg-surface-2"
            >
              <Icon name="download" size={18} />
              Download CV <span className="font-mono text-xs text-muted">PDF</span>
            </a>
          )}
        </div>
        <ol className="mt-9 flex flex-col gap-5">
          {experience.map((r) => (
            <li key={r.organisation} className="flex flex-wrap gap-x-10 gap-y-5">
              <div className="max-w-[280px] flex-[1_1_220px]">
                <div className="sticky top-28">
                  <p className="font-mono text-sm text-muted">{r.period}</p>
                  <p className="mt-2 text-lg font-medium">{r.organisation}</p>
                </div>
              </div>
              <article className="panel min-w-0 flex-[999_1_560px] rounded-card p-6 sm:p-8">
                <h3 className="text-2xl font-medium tracking-[-0.01em]">{r.title}</h3>
                <p className="mt-3 max-w-[720px] text-lg leading-relaxed text-soft">{r.summary}</p>
                <RolePoints points={r.points} />
              </article>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="skills-title" className="mt-28">
        <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-5">
          <SectionHeading eyebrow="Skills" title="What I use" id="skills-title" />
          <p className="max-w-[520px] leading-relaxed text-soft">
            I use AI-assisted development, and I can read, explain, debug and maintain what I build. The case studies
            show how each tool was applied.
          </p>
        </div>
        <dl className="mt-9 grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-4">
          {skillGroups.map((g) => (
            <div key={g.area} className="panel rounded-card p-6">
              <dt className="font-mono text-xs text-muted">{g.area}</dt>
              <dd className="mt-4 flex flex-wrap gap-2">
                {g.items.map((item) => (
                  <span
                    key={item}
                    className={`inline-flex min-h-8 items-center rounded-chip border px-3 text-sm ${
                      /basic/.test(item) ? "border-dashed border-border-strong text-soft" : "border-border bg-surface-2"
                    }`}
                  >
                    {item}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 ml-1 font-mono text-xs text-muted">Dashed = basic familiarity. No proficiency bars on purpose.</p>
      </section>

      <section aria-labelledby="approach-title" className="mt-28">
        <SectionHeading eyebrow="Approach" title="How I work" id="approach-title" />
        <ol className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] border-t border-border">
          {approach.map(([title, body], i) => (
            <li key={title} className="flex gap-4 border-b border-border py-7 pr-6">
              <span aria-hidden="true" className="w-8 shrink-0 pt-1 font-mono text-sm text-muted tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-lg font-medium">{title}</h3>
                <p className="mt-2 text-base leading-normal text-soft">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-28 grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-5">
        {education.map((e, i) => (
          <section key={e.title} aria-labelledby={`edu-title-${i}`} className="panel rounded-card p-8">
            <Eyebrow>Education</Eyebrow>
            <h2 id={`edu-title-${i}`} className="mt-3 font-serif text-display-5 leading-[1.05]">
              {e.title}
            </h2>
            <p className="mt-3 text-soft">{e.organisation}</p>
            <p className="mt-2 font-mono text-sm text-muted">
              {e.period} · {e.detail}
            </p>
          </section>
        ))}
        <section aria-labelledby="lang-title" className="panel rounded-card p-8">
          <Eyebrow>Languages</Eyebrow>
          <h2 id="lang-title" className="mt-3 font-serif text-display-5 leading-[1.05]">
            Spoken
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {spoken.map((l) => (
              <li key={l} className="inline-flex min-h-8 items-center rounded-chip border border-border bg-surface-2 px-3 text-sm">
                {l}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="next-title" className="panel flex flex-col justify-between gap-6 rounded-card p-8">
          <h2 id="next-title" className="font-serif text-display-5 leading-none">
            Want the details?
          </h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/contact/" className={buttonClass("primary")}>
              Get in touch
            </Link>
            <Link href="/services/" className={buttonClass("secondary")}>
              Services
            </Link>
            <Link href="/projects/" className={buttonClass("ghost")}>
              See the work
            </Link>
          </div>
        </section>
      </div>
    </Container>
  );
}
