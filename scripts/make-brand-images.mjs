// Regenerates the favicon (16/32/48px ICO), apple touch icon (180px) and share image (1200×630) in the
// after-hours terminal theme (D-037). Run after a build, then build again so the new files are exported:
//
//   npm run build && node scripts/make-brand-images.mjs && npm run build
//
// The images are drawn in a real browser on the built home page, so they use the site's own self-hosted fonts
// (Archivo condensed, JetBrains Mono) and colours. Uses Playwright (a dev dependency) on installed Edge, or
// Playwright's Chromium in CI. Nothing is fetched from another host.
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const PORT = 4174;
const OUT = "src/app";

// D-037 tokens.
const c = { bg: "#0e0e0c", fg: "#f2eee3", soft: "#b9b4a8", muted: "#8a857a", accent: "#ff5a2b", accentFg: "#0e0e0c", border: "rgb(242 238 227 / 0.12)" };
const display = "font-family: var(--font-archivo); font-weight: 600; font-stretch: 72%;";
const mono = "font-family: var(--font-jetbrains);";

/** The SK badge as in the header: accent square, dark condensed letters. `radius` 0 fills the canvas. */
const badge = (size, { font, radius, track = "-0.02em", weight = 700 }) => `
  <div style="width:${size}px;height:${size}px;border-radius:${radius}px;background:${c.accent};color:${c.accentFg};
    display:flex;align-items:center;justify-content:center;font-family:var(--font-archivo);font-weight:${weight};
    font-stretch:72%;font-size:${font}px;letter-spacing:${track};line-height:1">SK</div>`;

// Copy on the share image is already on the site: the hero's label and headline, and the nav.
const share = `
  <div style="position:relative;width:1200px;height:630px;overflow:hidden;background:${c.bg};color:${c.fg};font-family:var(--font-inter)">
    <div style="position:absolute;inset:0;padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between">
      <div style="display:flex;align-items:center;justify-content:space-between">
        <div style="display:flex;align-items:center;gap:18px">
          ${badge(56, { font: 30, radius: 8, weight: 600, track: "0" })}
          <span style="font-size:30px;font-weight:500;letter-spacing:-0.01em">Szymon Klejny</span>
        </div>
        <span style="${mono}font-size:20px;letter-spacing:-0.02em;text-transform:uppercase;color:${c.muted}">
          <span style="color:${c.accent}">●</span>&nbsp; Static site · no tracking
        </span>
      </div>
      <div>
        <p style="margin:0;${mono}font-size:22px;letter-spacing:-0.02em;text-transform:uppercase;color:${c.soft}">
          <span style="color:${c.accent}">[01]</span> Szymon Klejny · Software developer
        </p>
        <p style="margin:22px 0 0;${display}font-size:150px;line-height:0.9;letter-spacing:-0.035em;
          text-shadow:0 0 10px rgb(242 238 227 / 0.16),-1.2px 0 rgb(255 40 70 / 0.42),1.2px 0 rgb(40 150 255 / 0.42)">
          Software that<br>cuts <span style="color:${c.accent}">busywork.</span>
        </p>
      </div>
      <div style="display:flex;justify-content:space-between;border-top:1px solid ${c.border};padding-top:22px;
        ${mono}font-size:20px;letter-spacing:-0.02em;text-transform:uppercase;color:${c.muted}">
        <span>[Work] &nbsp;[Playground] &nbsp;[Blog] &nbsp;[About] &nbsp;[Contact]</span>
        <span>Source: after-hours terminal</span>
      </div>
    </div>
    <div style="position:absolute;inset:0;background:repeating-linear-gradient(to bottom,rgb(0 0 0 / 0.18) 0 1px,transparent 1px 3px)"></div>
    <div style="position:absolute;inset:0;box-shadow:inset 0 0 160px rgb(0 0 0 / 0.6)"></div>
  </div>`;

const images = [
  // Favicon sizes are drawn natively, so the browser hints the letters for each size.
  { name: "favicon-16", size: [16, 16], html: badge(16, { font: 13, radius: 3, track: "-0.04em", weight: 800 }), transparent: true },
  { name: "favicon-32", size: [32, 32], html: badge(32, { font: 24, radius: 6, track: "-0.03em", weight: 750 }), transparent: true },
  { name: "favicon-48", size: [48, 48], html: badge(48, { font: 34, radius: 9, track: "-0.03em", weight: 700 }), transparent: true },
  // iOS rounds the corners itself, so the apple icon is a full square.
  { name: "apple-icon", size: [180, 180], html: badge(180, { font: 104, radius: 0, weight: 650 }) },
  { name: "opengraph-image", size: [1200, 630], html: share },
];

/** ICO with PNG entries (supported by every current browser). */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + 16 * pngs.length;
  const entries = pngs.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4); // colour planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

const server = spawn(process.execPath, ["scripts/serve-out.mjs"], { env: { ...process.env, PORT: String(PORT) }, stdio: "ignore" });
const browser = await chromium.launch(process.env.CI ? {} : { channel: "msedge" });
try {
  // bypassCSP: the template uses inline styles, which the production CSP would block.
  const page = await browser.newPage({ bypassCSP: true, deviceScaleFactor: 1 });
  for (let i = 0; ; i++) {
    try {
      await page.goto(`http://localhost:${PORT}/`);
      break;
    } catch (e) {
      if (i > 40) throw e;
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  const shots = {};
  for (const img of images) {
    const [width, height] = img.size;
    await page.setViewportSize({ width: Math.max(width, 200), height: Math.max(height, 200) });
    await page.evaluate(
      async ({ html, transparent, bg }) => {
        document.documentElement.dataset.motion = "off";
        document.documentElement.style.background = transparent ? "transparent" : bg;
        document.body.style.cssText = `margin:0;background:${transparent ? "transparent" : bg}`;
        document.body.innerHTML = `<div id="shot" style="display:inline-block">${html}</div>`;
        // Lay out first, so the fonts the template uses start loading, then wait for them and a painted frame.
        void document.body.offsetWidth;
        await document.fonts.ready;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      },
      { html: img.html, transparent: !!img.transparent, bg: c.bg },
    );
    shots[img.name] = await page.locator("#shot > div").screenshot({ omitBackground: !!img.transparent });
  }
  writeFileSync(
    `${OUT}/favicon.ico`,
    ico([16, 32, 48].map((size) => ({ size, data: shots[`favicon-${size}`] }))),
  );
  writeFileSync(`${OUT}/apple-icon.png`, shots["apple-icon"]);
  writeFileSync(`${OUT}/opengraph-image.png`, shots["opengraph-image"]);
  console.log(`make-brand-images: wrote ${OUT}/favicon.ico (16/32/48), apple-icon.png (180), opengraph-image.png (1200×630)`);
} finally {
  await browser.close();
  server.kill();
}
