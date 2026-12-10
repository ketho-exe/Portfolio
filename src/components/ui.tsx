import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/** Page width: 1200px content (wide = 1320px for the playground and contact), 24px gutters. */
export function Container({ className = "", wide = false, ...props }: ComponentProps<"div"> & { wide?: boolean }) {
  return <div className={`mx-auto w-full ${wide ? "max-w-[1320px]" : "max-w-[1200px]"} px-4 sm:px-6 ${className}`} {...props} />;
}

type Variant = "primary" | "secondary" | "ghost";

/**
 * Terminal buttons, "[ LABEL ]" in a 2px box; inverse video on hover and focus. Primary: phosphor box, the one main
 * action per screen. Secondary and ghost: a dimmer box and secondary text.
 */
export function buttonClass(variant: Variant = "primary", className = "") {
  const styles = {
    primary: "text-fg",
    secondary: "border-border-strong text-soft",
    ghost: "border-border-strong text-soft",
  }[variant];
  return `btn-term tap min-h-12 ${styles} ${className}`;
}

type ButtonProps = { variant?: Variant };

/** For in-site routes. */
export function ButtonLink({ variant = "primary", className = "", ...props }: ComponentProps<typeof Link> & ButtonProps) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}

/** For files, mailto: and external URLs, which shouldn't go through client-side routing. */
export function ButtonAnchor({ variant = "primary", className = "", ...props }: ComponentProps<"a"> & ButtonProps) {
  return <a className={buttonClass(variant, className)} {...props} />;
}

/** Small mono tag. */
export function Tag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-chip bg-surface-2 px-2 py-1 font-term text-lg leading-none text-soft uppercase ${className}`}>
      {children}
    </span>
  );
}

/** Section label above headings: mono, uppercase, in brackets ("[Work]"). One per section, never decoration. */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`label ${className}`}>{children}</p>;
}

export function SectionHeading({
  eyebrow,
  title,
  id,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  id?: string;
  children?: ReactNode;
}) {
  return (
    <div className="max-w-3xl">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 id={id} className="mt-4 font-display text-display-3 leading-none text-balance">
        {title}
      </h2>
      {children && <p className="mt-4 text-base leading-relaxed text-soft text-pretty">{children}</p>}
    </div>
  );
}

/** Note with an icon, for honesty labels ("simulated", "confidential", ...). */
export function Note({ icon, children, className = "" }: { icon: ReactNode; children: ReactNode; className?: string }) {
  return (
    <p role="note" className={`panel flex items-start gap-3 rounded-panel px-5 py-4 text-base leading-relaxed text-soft ${className}`}>
      <span className="mt-0.5 shrink-0 text-muted">{icon}</span>
      <span>{children}</span>
    </p>
  );
}

/**
 * Visible marker for content the owner has not supplied yet.
 * Search the codebase for <Placeholder to find every gap before launch.
 */
export function Placeholder({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-panel border-2 border-dashed border-border-strong px-4 py-3 font-mono text-xs text-muted">
      <span className="text-fg">placeholder</span> · {children}
    </div>
  );
}
