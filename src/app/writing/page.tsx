import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/app/shared-metadata";
import { Icon } from "@/components/icons";
import { Container, Eyebrow } from "@/components/ui";
import { site } from "@/content/site";
import { articles, readingMinutes } from "@/content/writing";

export const metadata: Metadata = pageMetadata("/writing/", {
  title: "Writing",
  description: `Technical notes by ${site.name}, software developer, on workflow automation, document extraction and human review, grounded in the code behind this site's playground.`,
});

export default function WritingPage() {
  return (
    <Container className="pt-16 pb-24">
      <Eyebrow>Technical notes by {site.name}</Eyebrow>
      <h1 className="mt-4 font-serif text-display-1 leading-[0.9] tracking-[-0.02em]">Writing</h1>
      <p className="mt-6 max-w-[620px] text-lg leading-normal text-soft">
        Technical notes on workflow automation and document processing. Each one explains code you can run in the{" "}
        <Link href="/playground/" prefetch={false} className="text-fg underline decoration-muted underline-offset-4 hover:decoration-fg">
          Automation Playground
        </Link>
        .
      </p>

      <ul aria-label="Articles" className="mt-12 grid gap-4">
        {articles.map((a) => (
          <li key={a.slug}>
            <article className="panel lift relative rounded-card p-6 sm:p-8">
              <p className="font-mono text-xs text-muted">
                {a.topics.join(" · ")} · {readingMinutes(a)} min read
              </p>
              <h2 className="mt-3 font-serif text-display-4 leading-[1.02] text-balance">
                {/* The whole card is clickable via the link's ::after; the heading stays the link text. */}
                <Link href={`/writing/${a.slug}/`} className="after:absolute after:inset-0 after:rounded-card">
                  {a.title}
                </Link>
              </h2>
              <p className="mt-4 max-w-[720px] text-lg leading-relaxed text-soft">{a.description}</p>
              <p aria-hidden="true" className="mt-6 inline-flex items-center gap-2 font-medium">
                Read the article
                <Icon name="chevronRight" size={16} strokeWidth={1.5} />
              </p>
            </article>
          </li>
        ))}
      </ul>
    </Container>
  );
}
