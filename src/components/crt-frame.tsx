"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

/** Tilt in degrees at the window edge, and how far (as a share of the wall depth) the glass shifts in the tunnel. */
const TILT = 6;
const SHIFT = 0.45;
/** Parallax only with a mouse, from 768px, with Effects on and no reduced-motion request. */
const PARALLAX = "(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * The CRT monitor every page sits in (D-038): housing, a recessed tunnel with shaded walls, and curved glass.
 * The page scrolls inside the glass (#screen), so the bend filter and the overlays always cover what's on screen.
 * `overlay` sits on the glass but outside the bent layer, so its click targets match what's drawn (contact button).
 * Styles: the "CRT monitor" section of globals.css.
 */
export function CrtFrame({ children, overlay }: { children: ReactNode; overlay?: ReactNode }) {
  const housing = useRef<HTMLDivElement>(null);
  const walls = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  // Parallax: one pointermove listener, at most one write per frame. The transitions in CSS smooth it.
  useEffect(() => {
    const mq = matchMedia(PARALLAX);
    let x = 0;
    let y = 0;
    let frame = 0;
    // null until the first sync, so the off state is written once even if parallax never turns on.
    let on: boolean | null = null;

    const apply = () => {
      frame = 0;
      const r = (n: number) => Math.round(n * 100) / 100;
      // The glass sits one wall depth in from the tunnel mouth; read it here so it follows the media queries.
      const depth = (glass.current?.offsetLeft ?? 0) - 6;
      const dx = r(-x * depth * SHIFT);
      const dy = r(-y * depth * SHIFT);
      if (housing.current)
        housing.current.style.transform = `rotateX(${r(-y * TILT * 0.7)}deg) rotateY(${r(x * TILT)}deg) translate3d(${r(x * 16)}px, ${r(y * 12)}px, 0)`;
      if (glass.current) glass.current.style.transform = `translate(${dx}px, ${dy}px)`;
      walls.current?.style.setProperty("--dx", `${dx}px`);
      walls.current?.style.setProperty("--dy", `${dy}px`);
      glare.current?.style.setProperty("--gx", `${r(32 - x * 28)}%`);
      glare.current?.style.setProperty("--gy", `${r(20 - y * 18)}%`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
      y = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
      schedule();
    };
    const onLeave = () => {
      x = 0;
      y = 0;
      schedule();
    };
    const sync = () => {
      const want = mq.matches && document.documentElement.dataset.motion !== "off";
      if (want === on) return;
      on = want;
      if (on) {
        window.addEventListener("pointermove", onMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
      } else {
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        cancelAnimationFrame(frame);
        frame = 0;
        for (const el of [housing.current, glass.current]) el?.style.removeProperty("transform");
        for (const p of ["--dx", "--dy"]) walls.current?.style.removeProperty(p);
        for (const p of ["--gx", "--gy"]) glare.current?.style.removeProperty(p);
        document.documentElement.dataset.tilt = "off";
        return;
      }
      delete document.documentElement.dataset.tilt;
    };
    sync();
    mq.addEventListener("change", sync);
    window.addEventListener("motionchange", sync);
    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener("motionchange", sync);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Keyboard scrolling: with focus on <body>, the browser would scroll the (unscrollable) window, not the glass.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = scroller.current;
      const t = e.target as Element | null;
      if (!el || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (t && t !== document.body && t !== document.documentElement) return;
      const page = el.clientHeight * 0.85;
      const by: Record<string, number> = {
        ArrowDown: 40,
        ArrowUp: -40,
        PageDown: page,
        PageUp: -page,
        " ": e.shiftKey ? -page : page,
        Home: -el.scrollHeight,
        End: el.scrollHeight,
      };
      if (!(e.key in by)) return;
      e.preventDefault();
      el.scrollBy({ top: by[e.key] });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Route changes: the window never scrolls, so put the glass back at the top (or where it was, on Back/Forward).
  // Runs after Next's own scroll handling (child layout effects run first), so this wins.
  const pathname = usePathname();
  const positions = useRef(new Map<string, number>());
  const popped = useRef(false);
  const current = useRef(pathname);
  useEffect(() => {
    const el = scroller.current;
    const onScroll = () => positions.current.set(current.current, el?.scrollTop ?? 0);
    const onPop = () => (popped.current = true);
    el?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPop);
    return () => {
      el?.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPop);
    };
  }, []);
  useLayoutEffect(() => {
    if (current.current === pathname) return;
    current.current = pathname;
    const el = scroller.current;
    if (!el) return;
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const target = hash ? document.getElementById(hash) : null;
    if (target) target.scrollIntoView();
    else el.scrollTop = popped.current ? (positions.current.get(pathname) ?? 0) : 0;
    popped.current = false;
  }, [pathname]);

  return (
    <div className="crt-root">
      {/* Barrel bend for the glass: the map's red and green channels push each pixel outward with r² (see
          scripts/make-bend-map.mjs). Used by .crt-bend from 768px while Effects are on. */}
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter id="crt-bend" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
          <feImage href="/crt/bend-map.png" preserveAspectRatio="none" result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale="45" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div ref={housing} className="crt-housing">
        <div className="crt-tunnel">
          <div ref={walls} aria-hidden="true" className="crt-walls">
            <div className="crt-wall crt-wall-t" />
            <div className="crt-wall crt-wall-r" />
            <div className="crt-wall crt-wall-b" />
            <div className="crt-wall crt-wall-l" />
          </div>
          <div ref={glass} className="crt-glass">
            {/* Three nested elliptical clips: each pair of edges bows outward, like curved glass. */}
            <div className="crt-clip-a">
              <div className="crt-clip-b">
                <div className="crt-screen">
                  <div className="crt-bend">
                    <div ref={scroller} id="screen" className="crt-scroll">
                      {children}
                    </div>
                  </div>
                  {overlay}
                  <div aria-hidden="true" className="crt-sweep" />
                  <div aria-hidden="true" className="crt-grid" />
                  <div aria-hidden="true" className="crt-vignette" />
                  <div aria-hidden="true" className="crt-sheen" />
                  <div ref={glare} aria-hidden="true" className="crt-glare" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
