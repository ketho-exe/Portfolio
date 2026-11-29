import Link from "next/link";
import type { ReactNode } from "react";

const link = "text-fg underline decoration-muted underline-offset-4 transition-colors hover:decoration-fg";
const TOKEN = /\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`/g;

/** Renders the inline syntax used in src/content/writing.ts: `[label](href)` links and `code` spans. */
export function InlineText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    if (m[3] !== undefined) {
      out.push(
        <code key={at} className="rounded-chip bg-surface-2 px-1.5 py-0.5 font-mono text-[0.85em] text-fg">
          {m[3]}
        </code>,
      );
    } else if (m[2].startsWith("/")) {
      out.push(
        <Link key={at} href={m[2]} prefetch={m[2] === "/playground/" ? false : undefined} className={link}>
          {m[1]}
        </Link>,
      );
    } else {
      out.push(
        <a key={at} href={m[2]} target="_blank" rel="noopener noreferrer" className={link}>
          {m[1]}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>,
      );
    }
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
