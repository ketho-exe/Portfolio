"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { site } from "@/content/site";
import { Icon, type IconName } from "./icons";

type Item = { label: string; href: string; icon: IconName; external: boolean };

/**
 * Quarter-arc slots around the trigger's centre (radius 96px): above, upper-left, left. A 48px link on a
 * 96px radius leaves ~25px between neighbours and ~44px to the 56px trigger. Labels sit outward.
 */
const R = 96;
const D = Math.round(R * Math.SQRT1_2);
const SLOTS = [
  { x: 0, y: -R, side: "top" },
  { x: -D, y: -D, side: "left" },
  { x: -R, y: 0, side: "left" },
] as const;
/** "hover": a mouse is over it (preview). "pinned": opened by click, tap or keyboard; stays until closed. */
type Mode = "hover" | "pinned" | null;

/**
 * Floating contact button whose email, LinkedIn and GitHub links fan out on an arc. Desktop only: below 768px the tab bar
 * already has Contact, and the button would cover content.
 * Open state lives in React, not CSS :hover/:focus-within, because touch browsers keep those
 * "stuck" after a tap, which made the menu impossible to close on phones.
 */
export function ContactButton() {
  const [mode, setMode] = useState<Mode>(null);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const open = mode !== null;

  // Tap or click anywhere else closes it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element;
      if (!root.current?.contains(target) || !target.closest("a, button")) setMode(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const items = [
    site.email && { label: "Email", href: `mailto:${site.email}`, icon: "mail", external: false },
    site.linkedin && { label: "LinkedIn", href: site.linkedin, icon: "linkedin", external: true },
    site.github && { label: "GitHub", href: site.github, icon: "github", external: true },
  ].filter(Boolean) as Item[];

  if (!items.length) return null;
  return (
    <div
      ref={root}
      className={`fab fixed right-8 bottom-8 z-30 hidden size-14 md:block ${open ? "open" : ""}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && !mode && setMode("hover")}
      onPointerLeave={(e) => e.pointerType === "mouse" && mode === "hover" && setMode(null)}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node | null)) setMode((m) => (m === "pinned" ? null : m));
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setMode(null);
          button.current?.focus();
        }
      }}
    >
      {/* Belongs to the menu, so the pointer can cross from the trigger to a link without closing it. */}
      <div aria-hidden="true" className="fab-bridge" />
      <button
        ref={button}
        type="button"
        aria-label="Contact me"
        aria-expanded={open}
        aria-controls="contact-links"
        onClick={() => setMode(mode === "pinned" ? null : "pinned")}
        className={`tap relative z-10 flex size-14 cursor-pointer items-center justify-center rounded-full border border-accent-line bg-accent-deep text-fg hover:bg-surface-hover ${
          open ? "shadow-[0_0_0_6px_var(--accent-soft),0_0_32px_var(--accent-hairline)]" : ""
        }`}
      >
        <Icon name={mode === "pinned" ? "close" : "chat"} size={20} strokeWidth={1.5} />
      </button>
      {/* inert while closed, so the hidden links can't be tabbed to or tapped. */}
      <ul id="contact-links" aria-label="Contact links" inert={!open} className="absolute inset-0">
        {items.map((item, i) => {
          const slot = SLOTS[i];
          return (
            <li
              key={item.label}
              className="fab-item"
              style={{ "--x": `${slot.x}px`, "--y": `${slot.y}px`, "--i": i } as CSSProperties}
            >
              <a
                href={item.href}
                onClick={() => setMode(null)}
                className="relative flex size-12 items-center justify-center rounded-full border border-accent-line bg-surface-solid text-accent shadow-[0_0_0_4px_var(--accent-wash),0_8px_24px_-8px_var(--accent-line)] transition-colors hover:bg-accent-deep hover:text-fg focus-visible:bg-accent-deep focus-visible:text-fg"
                {...(item.external && { target: "_blank", rel: "noopener noreferrer" })}
              >
                <Icon name={item.icon} size={20} strokeWidth={1.5} />
                <span
                  data-side={slot.side}
                  className="fab-label chrome rounded-chip px-2 py-1 text-sm font-medium text-fg"
                >
                  {item.label}
                </span>
                {item.external && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
