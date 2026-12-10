import type { CSSProperties } from "react";

/** Delay for the home page's boot reveal: elements with `.rv` fade up in this order after Continue (globals.css). */
export const rv = (s: number) => ({ "--rv": `${s}s` }) as CSSProperties;
