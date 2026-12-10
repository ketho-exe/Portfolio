# Portfolio

Personal portfolio and digital studio: web development, software solutions, business automation and integrations.

**Status:** live at https://www.sklejny.dev (Vercel). Site, case studies, About content and the automation playground are in place.

## Stack

Next.js 16 (App Router, static export) · React 19 · TypeScript · Tailwind CSS v4

## Setup

Requires Node.js 20.9+.

```bash
npm install
npm run dev      # http://localhost:3000
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server (`predev` copies PDF.js / Tesseract.js assets into `public/vendor/`) |
| `npm run build` | Static export to `out/` (`prebuild` copies vendor assets, `postbuild` fixes Windows segment files) |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm run test` | Vitest unit tests (engine, workflows, UI logic) |
| `npm run check` | Lint + typecheck + tests + build (run before committing) |
| `npm run e2e` | Playwright journeys + axe accessibility checks against `out/` (build first; uses installed Edge locally) |
| `npm run check:all` | `check` + `e2e` |
| `node scripts/make-bend-map.mjs` | Redraws `public/crt/bend-map.png`, the displacement map that bends the CRT glass |
| `node scripts/make-brand-images.mjs` | Redraws the favicon, apple icon and share image from the built site (run after `npm run build`, then build again) |

## Structure

```text
src/
  app/          routes: /, /projects, /projects/[slug], /services, /services/websites, /services/automation, /playground, /writing, /about, /contact
  components/   shared UI (ui.tsx), header/footer/tab bar, contact button, project index
  content/      site.ts (identity, contact), projects.ts (case studies), services.ts (freelance services, enquiry emails), skills.ts, experience.ts
  features/playground/
    engine/     workflow schema, graph validation, executor (pure TS, tested)
    adapters/   integrations: simulated (finance, helpdesk) or on-device (document reading, field rules)
    intake/     file checks, PDF/OCR reading, .eml parsing, CSV export (runs in the browser)
    workflows/  workflow definitions + sample inputs (expected outcomes tested)
    ui/         React Flow graph, replay, inspector
e2e/            Playwright specs (pages, navigation, CRT frame and boot screen, playground, file intake, axe); test.ts is the shared fixture; fixtures/ builds synthetic test files
scripts/        serve-out.mjs (static server for e2e), copy-vendor.mjs (pre-dev/build), fix-segment-files.mjs (postbuild, see below),
                make-brand-images.mjs (favicon, apple icon, share image), make-bend-map.mjs (CRT glass bend map)
```

## Content

Edit `src/content/`. Fields left `null` render as visible placeholders. Never fill them with invented details.

## Environment variables

None yet. A `.env.example` will be added with the first one.

## Deployment

Hosted on Vercel, deployed from `main`. `npm run build` produces a static site in `out/` that any static host can serve. `vercel.json` sets the security headers (CSP, `frame-ancestors`, HSTS with `includeSubDomains`, `nosniff`, referrer and permissions policies); `scripts/serve-out.mjs` applies the same headers in e2e tests.

Host requirements for the playground's file intake:

- Serve `.mjs` as `text/javascript` and `.wasm` as `application/wasm`, or the PDF reader won't load.
- `out/vendor/` holds about 19 MB of PDF.js / Tesseract.js assets (fetched only when a visitor reads a file). They are copied from `node_modules` at build time and not committed.
- Production pages carry a Content-Security-Policy `<meta>` tag (`connect-src 'self'`), and `vercel.json` sends the same policy as a header. Keep the two in step. The header also applies to the PDF.js and Tesseract workers, so it needs `'wasm-unsafe-eval'`. On another host, copy these headers.

## Known limitations

- Professional case studies are anonymised: no screenshots or code.
- Playground file intake: up to 10 MB, the first 5 PDF pages (3 for OCR), English OCR only. Field extraction is rule-based, not AI.
- After changing `generateStaticParams`, restart `npm run dev`, or new slugs 404 in dev.
- No contact form (a static export has no server). Enquiries are `mailto:` links with each service's subject and questions pre-filled (`enquiryHref()` in `src/content/services.ts`).

## Known issue: Windows builds

Next.js 16.4 writes prefetch payloads with backslash paths on Windows (`about/__next.about/__PAGE__.txt` instead of `about/__next.about.__PAGE__.txt`), so client prefetches 404. `postbuild` runs `scripts/fix-segment-files.mjs` to flatten them; it does nothing on Linux/macOS builds. Remove it once Next fixes the export.

## Production origin

`site.url` in `src/content/site.ts` is `https://www.sklejny.dev`. The sitemap, robots.txt and share-image URLs are built from it, and an e2e test checks they use that origin. The `*.vercel.app` alias is behind Vercel Authentication, so never point `site.url` at it.

## CV

`public/cv/szymon-klejny-cv.pdf` is public and indexable: keep the phone number out of it.
