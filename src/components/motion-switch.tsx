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
 * The one Effects control: off removes the glass bend, the tilt, the boot screen, the glow pulse, the marquee, the
 * blinking cursor and the entrances. The monitor frame stays: it's the layout. Shown in the header (desktop) and the footer HUD; both copies share one state.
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
      className={`inv inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 border-2 border-border-strong px-3 font-term text-xl leading-none text-soft uppercase ${className}`}
    >
      Effects
      {/* The state is aria-pressed; the bracket is its visible echo, so it stays out of the accessible name. */}
      <span aria-hidden="true" className={on ? "text-fg" : "text-muted"}>
        [{on ? "on" : "off"}]
      </span>
    </button>
  );
}
