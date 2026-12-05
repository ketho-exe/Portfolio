"use client";

import { useSyncExternalStore } from "react";

// The pre-paint script in layout.tsx sets data-motion="off" from storage; every switch keeps it in sync.
const EVENT = "motionchange";
const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};
const motionOn = () => document.documentElement.dataset.motion !== "off";

/** True unless the visitor switched the effects off. For use in client components. */
export function useMotionOn() {
  return useSyncExternalStore(subscribe, motionOn, () => true);
}

/**
 * The one Effects control: off removes the CRT layer, the RGB split, the glitch, the marquee, the blinking dot and
 * the entrances. Shown in the header (desktop) and the footer HUD; both copies share one state.
 */
export function MotionSwitch({ className = "" }: { className?: string }) {
  const on = useMotionOn();

  function toggle() {
    const next = on ? "off" : "on";
    if (next === "off") document.documentElement.dataset.motion = "off";
    else delete document.documentElement.dataset.motion;
    try {
      localStorage.setItem("motion", next);
    } catch {
      // Storage can be unavailable (private mode); the switch still works for this page view.
    }
    window.dispatchEvent(new Event(EVENT));
  }

  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={toggle}
      className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-control border border-border-strong px-4 font-mono text-[13px] tracking-[-0.02em] text-soft uppercase transition-colors hover:border-fg hover:text-fg ${className}`}
    >
      Effects
      {/* The state is aria-pressed; the bracket is its visible echo, so it stays out of the accessible name. */}
      <span aria-hidden="true" className={on ? "text-accent" : "text-muted"}>
        [{on ? "on" : "off"}]
      </span>
    </button>
  );
}
