// Writes public/crt/bend-map.png: the displacement map for the CRT glass's barrel bend (D-038).
// 512×512, R = 0.5 + u·r²/4, G = 0.5 + v·r²/4, B = 128, with u, v in −1..1 and r² = u² + v².
// The SVG filter in crt-frame.tsx reads it with feDisplacementMap (sRGB, scale ≈ 45px).
// Run: node scripts/make-bend-map.mjs (stdlib only; the PNG is committed).
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const N = 512;
const byte = (x) => Math.max(0, Math.min(255, Math.round(x * 255)));

// One filter byte (0 = none) and RGB per pixel, per row.
const raw = Buffer.alloc(N * (1 + N * 3));
for (let y = 0; y < N; y++) {
  const row = y * (1 + N * 3);
  const v = ((y + 0.5) / N) * 2 - 1;
  for (let x = 0; x < N; x++) {
    const u = ((x + 0.5) / N) * 2 - 1;
    const r2 = u * u + v * v;
    const i = row + 1 + x * 3;
    raw[i] = byte(0.5 + (u * r2) / 4);
    raw[i + 1] = byte(0.5 + (v * r2) / 4);
    raw[i + 2] = 128;
  }
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(N, 0);
ihdr.writeUInt32BE(N, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // colour type: RGB
// sRGB chunk (rendering intent: perceptual), so browsers don't colour-manage the map's values.
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("sRGB", Buffer.from([0])),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

const out = new URL("../public/crt/bend-map.png", import.meta.url);
mkdirSync(new URL(".", out), { recursive: true });
writeFileSync(out, png);
console.log(`bend-map.png: ${png.length} bytes`);
