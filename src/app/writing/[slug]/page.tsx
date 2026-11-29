import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/app/shared-metadata";
import { blogPosting } from "@/app/structured-data";
import { InlineText } from "@/components/article-text";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui";
import { site } from "@/content/site";
import { articles, getArticle, readingMinutes, type ArticleBlock } from "@/content/writing";

export const dynamicParams = false;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/writing/[slug]">): Promise<Metadata> {
  const a = getArticle((await params).slug);
  return a
    ? pageMetadata(`/writing/${a.slug}/`, {
        title: a.metaTitle,
        description: a.description,
        article: { published: a.published, updated: a.updated },
      })
    : {};
}

function Block({ block, n }: { block: ArticleBlock; n: string }) {
  if ("p" in block) {
    return (
      <p className="mb-5 text-lg leading-[1.75] text-soft">
        <InlineText text={block.p} />
      </p>
    );
  }
  if ("ul" in block) {
    return (
      <ul className="mb-6 list-disc space-y-2 pl-6 text-lg leading-[1.7] text-soft marker:text-muted">
        {block.ul.map((item) => (
          <li key={item.slice(0, 40)}>
            <InlineText text={item} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <figure className="mb-6">
      {/* Focusable so keyboard users can scroll long lines on narrow screens. */}
      <pre
        tabIndex={0}
        aria-labelledby={`${n}-cap`}
        className="panel overflow-x-auto rounded-panel bg-code p-5 font-mono text-sm leading-relaxed text-fg"
      >
        <code>{block.code}</code>
      </pre>
      <figcaption id={`${n}-cap`} className="mt-2 text-sm text-muted">
        {block.caption}
      </figcaption>
    </figure>
  );
}

export default async function ArticlePage({ params }: PageProps<"/writing/[slug]">) {
  const a = getArticle((await params).slug);
  if (!a) notFound();

  const meta = [
    ["Author", site.name],
    ["Topics", a.topics.join(" · ")],
    ["Reading time", `${readingMinutes(a)} min`],
    ...(a.published ? [["Published", a.published]] : []),
  ];

  return (
    <article className="pb-24">
      <JsonLd data={blogPosting(a)} />
      <header className="mx-auto max-w-[1200px] px-4 pt-14 sm:px-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap gap-2 font-mono text-sm text-muted">
            <li>
              <Link href="/" className="text-soft underline underline-offset-4">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/writing/" className="text-soft underline underline-offset-4">
                Writing
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="min-w-0">
              <span aria-current="page">{a.metaTitle}</span>
            </li>
          </ol>
        </nav>
        <h1 className="mt-8 max-w-[1000px] font-serif text-display-2 leading-[0.98] tracking-[-0.01em] text-balance">
          {a.title}
        </h1>
        <p className="mt-6 max-w-[720px] text-xl leading-normal text-soft">{a.description}</p>
        <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
          {meta.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 font-medium">
                {label === "Author" ? (
                  <Link href="/about/" rel="author" className="underline decoration-muted underline-offset-4 hover:decoration-fg">
                    {value}
                  </Link>
                ) : (
                  value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mx-auto grid max-w-[1200px] gap-12 px-4 pt-16 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-x-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <nav aria-label="On this page" className="text-base">
            <p className="mb-3 text-sm text-muted">On this page</p>
            {a.sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="block border-l-2 border-border px-4 py-2 text-soft transition-colors hover:border-fg hover:text-fg"
              >
                {s.heading}
              </a>
            ))}
          </nav>
          <ButtonLink href="/playground/" prefetch={false} variant="secondary" className="mt-7 min-h-11 px-4 text-sm">
            <Icon name="play" size={14} />
            Run it yourself
          </ButtonLink>
        </div>
        <div className="max-w-[760px] min-w-0">
          {a.sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`h-${s.id}`} className="mb-14 scroll-mt-28 last:mb-0">
              <h2 id={`h-${s.id}`} className="mb-5 font-serif text-display-5 leading-[1.05]">
                {s.heading}
              </h2>
              {s.blocks.map((b, i) => (
                <Block key={i} block={b} n={`${s.id}-${i}`} />
              ))}
            </section>
          ))}
        </div>
      </div>

      <nav aria-label="Related" className="mx-auto max-w-[1200px] px-4 pt-24 sm:px-6">
        <p className="mb-4 text-sm text-muted">Keep going</p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-5">
          {a.related.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              prefetch={r.href === "/playground/" ? false : undefined}
              className="panel lift flex flex-col gap-2 rounded-card p-7"
            >
              <span className="font-serif text-display-5 leading-[1.05]">{r.label}</span>
              <span className="text-base leading-relaxed text-soft">{r.body}</span>
            </Link>
          ))}
        </div>
      </nav>
    </article>
  );
}
