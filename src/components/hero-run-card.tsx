import type { CSSProperties } from "react";
import type { HeroRun } from "@/features/playground/hero-run";

/** The fields the hero shows, in order. Currency comes from `run.currency`. */
const SHOWN = ["Supplier", "Invoice no."] as const;

const n = (i: number) => String(i + 1).padStart(2, "0");

/**
 * The home hero's run card, drawn as a terminal panel: a real run of the playground's invoice workflow (computed at
 * build time), cut down to supplier, invoice number, currency, total and status. Rows rise in once.
 */
export function HeroRunCard({ run, className = "", style }: { run: HeroRun; className?: string; style?: CSSProperties }) {
  const ran = run.steps.filter((s) => s.status === "success").length;
  const skipped = run.steps.some((s) => s.status === "skipped");
  const simulated = run.steps.filter((s) => s.simulated).map((s) => s.label);
  const total = run.fields[run.keyField];
  const rows: { label: string; value: string; confidence?: number }[] = [
    ...SHOWN.flatMap((label) => run.fields.filter((f) => f.label === label)),
    { label: "Currency", value: run.currency },
  ];

  return (
    <figure aria-labelledby="run-title" className={`m-0 min-w-0 ${className}`} style={style}>
      <div className="terminal overflow-hidden rounded-card font-mono">
        {/* Title bar: workflow id and the engine's run state (heroRun throws unless the run succeeded). */}
        <div className="flex min-h-11 items-center justify-between gap-4 border-b border-border bg-code px-5 text-[13px] tracking-[-0.02em]">
          <span className="truncate text-soft">&gt; {run.id}</span>
          <span className="flex shrink-0 items-center gap-2 text-ok uppercase">
            <span aria-hidden="true">●</span> done
          </span>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 pt-4 pb-2">
          <p id="run-title" className="flex min-w-0 flex-wrap items-baseline gap-x-3 font-sans">
            <span className="shrink-0 text-sm font-medium">{run.workflow}</span>
            <span className="truncate font-mono text-xs text-muted">{run.fileName}</span>
          </p>
          <span className="shrink-0 rounded-chip border border-accent-hairline px-2 py-0.5 text-xs text-accent">sample run</span>
        </div>

        <dl className="px-5">
          {rows.map((f, i) => (
            <div
              key={f.label}
              className="run-field grid min-h-11 grid-cols-[124px_minmax(0,1fr)] items-center gap-3 border-t border-dashed border-border py-2 first:border-t-0"
              style={{ "--i": i } as CSSProperties}
            >
              <dt className="flex gap-3 text-xs text-muted uppercase">
                <span aria-hidden="true" className="text-accent tabular-nums">
                  {n(i)}
                </span>
                {f.label}
              </dt>
              <dd className="min-w-0 text-right font-sans text-sm text-balance">
                {f.value}
                {f.confidence !== undefined && (
                  <span className="ml-3 font-mono text-xs text-muted tabular-nums">
                    <span className="sr-only">confidence </span>
                    {f.confidence.toFixed(2)}
                  </span>
                )}
              </dd>
            </div>
          ))}
          <div
            className="run-field flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-dashed border-border-strong py-4"
            style={{ "--i": rows.length } as CSSProperties}
          >
            <dt className="flex gap-3 text-xs text-muted uppercase">
              <span aria-hidden="true" className="text-accent tabular-nums">
                {n(rows.length)}
              </span>
              {total.label}
            </dt>
            <dd className="font-display text-5xl leading-none text-accent tabular-nums">{total.value}</dd>
          </div>
        </dl>

        {/* Footer line: the workflow's own result status and how many steps ran. */}
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border bg-code px-5 py-2 text-xs">
          <span className="font-sans text-sm text-fg">{run.status}</span>
          <span className="text-muted">
            {ran} of {run.steps.length} steps{skipped && " · review skipped"}
          </span>
        </div>
        {simulated.length > 0 && (
          <p className="border-t border-border px-5 py-2 text-xs text-muted">Simulated step: {simulated.join(", ")}</p>
        )}
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted">
        Real output from the playground&apos;s invoice workflow on a synthetic sample. For samples, text extraction is
        simulated.
      </figcaption>
    </figure>
  );
}
