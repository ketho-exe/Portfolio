<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Agent guide

Personal portfolio and digital studio. Full brief: `vault/01 Strategy/Project Brief.md`.

## Session routine

1. Read this file and `README.md`.
2. Read `vault/00 Dashboard/Home.md` (current phase, priorities, next tasks).
3. `git status` and `git log --oneline -10`.
4. Continue the next incomplete task. Don't restart planning.
5. At the end: update the dashboard, `vault/05 Development/Changelog.md` and, for real decisions, `vault/05 Development/Decisions.md`. Keep it short.

`vault/` is the Obsidian vault. It is git-ignored on purpose (personal career notes). Never commit it.

## Hard rules

- **No invented facts.** No made-up name, bio, employers, contact details, metrics, testimonials or outcomes. Unknowns stay `null` in `src/content/*.ts` and render as `<Placeholder>`.
- Label every project honestly (`kind`, `status`). Simulations must say they are simulations.
- No confidential employer data, code or screenshots. Synthetic data only.
- No secrets in the repo or client bundle. Add `.env.example` (names only) when the first env var appears.
- Don't deploy, push, buy, subscribe or publish without the owner's explicit OK.
- Be concise in code comments, docs and reports.

## Architecture (short)

- Next.js 16 App Router, TypeScript, Tailwind CSS v4. **Static export** (`output: "export"`), so: no server actions, no request-time route handlers, no middleware/proxy, no ISR. Cache Components is off because it is incompatible with export.
- Dynamic routes need `generateStaticParams` and `dynamicParams = false`.
- Metadata routes (`robots.ts`, `sitemap.ts`) need `export const dynamic = "force-static"`. Absolute URLs come from `site.url` (null until the domain is known). Links to `/playground/` use `prefetch={false}` so its large bundle isn't fetched from every page.
- Content lives in `src/content/` as typed data. Pages in `src/app/`. Shared UI in `src/components/ui.tsx`.
- Services (D-039): `/services/`, `/services/websites/`, `/services/automation/` from `src/content/services.ts`, built from `src/components/services.tsx`. Software development is the `#development` section of `/services/`, not a page. Each page must stand alone as a landing page for an outreach email. No prices, response times, testimonials or client claims; mark work "Done before" only where a case study backs it. Enquiries are pre-filled `mailto:` links (no form: no server, CSP `connect-src 'self'`). New service pages go in `servicePaths` (sitemap and e2e routes). Header nav: Blog and About hide between 768 and 1024px so six links fit; the phone tab bar has Services instead of About.
- Design: one theme, "CRT monitor" (D-038, supersedes D-037): every page sits on the curved glass of a red-phosphor CRT. `CrtFrame` (`src/components/crt-frame.tsx`, in `layout.tsx`) draws the housing, a tunnel with shaded walls and three nested elliptical clips; **the page scrolls inside the glass (`#screen`), never the window**, so use `#screen`'s `scrollTop` (e2e: `screenTop()`), not `window.scrollY`. Anything `position: fixed` in a page is fixed to the glass (`.crt-bend` is its containing block). The contact button is passed as `overlay` so it sits on the glass outside the bent layer. Parallax: one throttled `pointermove` listener moves the housing (tilt), glass and walls and the glare; off below 768px, for coarse pointers, reduced motion and Effects off (`html[data-tilt="off"]`). Bent text: SVG `feDisplacementMap` with `public/crt/bend-map.png` (from `scripts/make-bend-map.mjs`), from 768px with Effects on; off in WebKit (`html[data-bend="off"]`, set before paint) because it drew blank and slow there. Keep links away from the glass edges (`.crt-page` padding), where the bend moves drawn text off its click target. Tokens in `src/app/globals.css`; use token classes (`bg-bg`, `text-fg`/`text-soft`/`text-muted` as the three text roles, `border-border`/`border-border-strong`, `text-ok`, `text-danger`, `.panel` for cards, `.chrome` only for sticky header/tab bar), not raw colours. Phosphor #ff7a5c on glass #160504 → #2e0c08; the accent is the phosphor itself. Hover and focus are inverse video (`.inv`, `a.bracket`, `.btn-term`, `.work-row`). Fonts via `next/font`: Archivo wide (`font-display`/`font-serif`: wdth 125%, weight 900, uppercase) for headlines, IBM Plex Mono for body and figures, VT323 (`font-term`) for labels, nav, buttons and the HUD. Section labels are `.label` (VT323, bracketed via CSS, muted); bracketed links use `.bracket`; buttons are `buttonClass()` → `.btn-term` ("[ LABEL ]"). Square corners except dots and the round contact button. Home only: `BootScreen` shows once per session (`sessionStorage.booted`; pre-paint script sets `html[data-boot]`), never with reduced motion, Effects off or no JS; Continue reveals elements marked `.rv` in `--rv` order (`rv()` in `src/components/reveal.ts`). Moving effects (tilt, boot, ribbon marquee, blinking cursor/dot, `.rgb` glow pulse, entrances) need the Effects switch on (`data-motion="off"` removes them; saved, applied before paint) and no `prefers-reduced-motion`; `prefers-contrast: more` drops the grid, glow and vignette. The home page's run card (playground panel) is real engine output computed at build time (`src/features/playground/hero-run.ts`). From 768px (Tailwind `md`) the header shows the nav; below it a bottom tab bar replaces it, the bezel is thin and the contact button is hidden. Tailwind breakpoints follow the window, and the glass is narrower, so check layouts at 1024 and 1366. The Effects switch is in the header from 1280px and always in the footer HUD.
- Playground engine: `src/features/playground/engine/`. Pure TS, no React. Zod schema → `validateWorkflow` → `runWorkflow` (async, never throws, per-step timeout). Node types: trigger, validate, condition, transform, classify, integration (adapter), review, output. A review node pauses the run (`status: "waiting"`); `resumeWorkflow` applies the person's decision. Adapters are injected; browser adapters must be `simulated: true` (mock) or `runsLocally: true` (real work on the device, no network). Integration steps may set `timeoutMs`. Every engine change needs a Vitest test.
- Playground UI: `src/features/playground/ui/` (React Flow 13, read-only graph that replays the engine's event log). Workflows and samples: `src/features/playground/workflows/`; each sample's `expected` outcome is asserted in tests.
- File intake: `src/features/playground/intake/`. Visitors' files are read in the browser only (PDF.js, Tesseract.js, `.eml` parser) and never uploaded or stored. Library assets are self-hosted in `public/vendor/` (git-ignored, copied by `scripts/copy-vendor.mjs`). Production pages set a CSP `<meta>` with `connect-src 'self'`, and `vercel.json` sends the same policy as a header (plus `frame-ancestors` and `'wasm-unsafe-eval'` for the workers). Keep them in step; don't loosen them or add third-party hosts.

## Checks

`npm run check` = lint + typecheck + Vitest + production build. Run it before every commit. For UI or routing changes also run `npm run e2e` (Playwright + axe on the built site), or `npm run check:all` for both. Review mobile (375px) and desktop before calling UI work done.
