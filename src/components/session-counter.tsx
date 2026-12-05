"use client";

import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/** 3725 → "01:02:05". */
export function formatSession(seconds: number): string {
  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
}

/**
 * Header HUD: a blinking dot and the time spent on the site, like a VCR tape counter. Lives in the layout, so it
 * keeps counting across page changes; pauses while the tab is hidden. Decorative, so hidden from screen readers.
 */
export function SessionCounter({ className = "" }: { className?: string }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    let timer: number | undefined;
    const start = () => {
      if (timer === undefined && !document.hidden) timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    };
    const stop = () => {
      window.clearInterval(timer);
      timer = undefined;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <span
      aria-hidden="true"
      className={`items-center gap-2 font-mono text-[13px] tracking-[-0.02em] whitespace-nowrap text-muted uppercase tabular-nums ${className}`}
    >
      <span className="blink text-accent">●</span>
      Session {formatSession(seconds)}
    </span>
  );
}
