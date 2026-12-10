"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";

/** How long the reveal runs after Continue (collapse, sweep, staggered content) before the boot state is cleared. */
const REVEAL_MS = 2400;
export const BOOT_KEY = "booted";

/**
 * Home page power-on screen, once per browser session (D-038). The layout's pre-paint script sets
 * html[data-boot="on"] on the home page when it hasn't run this session, Effects are on and there's no reduced-motion
 * request; without that attribute (no JavaScript, later visits) this stays display: none and the real page, which is
 * always server-rendered underneath, shows as normal. Continue (or Escape) sets data-boot="go", which the CSS turns
 * into the collapse, the scan sweep and the staggered reveal.
 */
export function BootScreen() {
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.boot !== "on") return;
    button.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && start();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="boot" role="region" aria-label="Welcome">
      <div className="boot-on flex flex-col items-center gap-[clamp(14px,2.6vh,26px)] text-center">
        <p className="font-term text-[22px] leading-none text-soft">SKLEJNY.DEV · SYSTEM READY</p>
        <p className="font-display text-[min(11vw,13vh,128px)] leading-[0.88]">
          {site.name.split(" ").map((w) => (
            <span key={w} className="block">
              {w}
            </span>
          ))}
        </p>
        <p className="font-display text-[clamp(16px,1.9vw,26px)] leading-tight">{site.headline}</p>
        <p className="max-w-[520px] text-[17px] leading-relaxed text-soft">
          {site.pitch}
        </p>
        <button ref={button} type="button" onClick={start} className="btn-term mt-2 text-[28px]">
          Continue<span aria-hidden="true" className="cursor"> ▮</span>
        </button>
      </div>
    </div>
  );
}

function start() {
  const html = document.documentElement;
  if (html.dataset.boot !== "on") return;
  html.dataset.boot = "go";
  try {
    sessionStorage.setItem(BOOT_KEY, "1");
  } catch {
    // Storage can be unavailable (private mode); the screen just shows again next visit.
  }
  // Focus goes to the start of the page, so the next Tab reaches the skip link.
  document.getElementById("top")?.focus({ preventScroll: true });
  window.setTimeout(() => delete html.dataset.boot, REVEAL_MS);
}
