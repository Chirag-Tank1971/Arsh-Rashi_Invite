// Renders the jungle's SVG layers (scripts/gen-jungle.mjs) to WebP. The browser moves bitmaps
// cheaply; the SVGs, with their watercolour filters, would be re-painted on every frame of the
// opening and stall it.   node scripts/raster-jungle.mjs
//
// On the way the greens are calmed into a muted, sage watercolour: the colour is drawn down,
// warmed a touch and washed towards the paper, and a soft paper grain is laid into the paint
// (the transparent parts stay untouched).
import { mkdirSync, readdirSync, statSync } from "node:fs";
import sharp from "sharp";

const src = "assets-source/jungle", dir = "public/jungle";
const W = 660, H = 1760;
const SATURATION = 0.56; // of the original colour
const WASH = 0.1;        // how far towards the paper
const PAPER = [247, 240, 228];
const GRAIN = 0.07;      // ± brightness of the grain

// a seeded grain, soft at about three pixels, the same for every layer
let seed = 20270219;
const rand = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gw = Math.ceil(W / 3), gh = Math.ceil(H / 3);
const small = Buffer.alloc(gw * gh);
for (let i = 0; i < small.length; i++) small[i] = Math.round(rand() * 255);
const grain = await sharp(small, { raw: { width: gw, height: gh, channels: 1 } })
  .resize(W, H, { kernel: "cubic" })
  .raw()
  .toBuffer();

mkdirSync(dir, { recursive: true });
for (const name of readdirSync(src).filter((n) => n.endsWith(".svg"))) {
  const out = `${dir}/${name.replace(".svg", ".webp")}`;
  const { data, info } = await sharp(`${src}/${name}`, { density: 72 * 1.1 })
    .resize(W, H)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let p = 0, i = 0; i < data.length; i += 4, p++) {
    if (data[i + 3] === 0) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    const k = 1 + (grain[p] / 127.5 - 1) * GRAIN;
    const c = [l + (r - l) * SATURATION + 6, l + (g - l) * SATURATION + 1, l + (b - l) * SATURATION - 3];
    for (let j = 0; j < 3; j++) {
      const v = (c[j] * (1 - WASH) + PAPER[j] * WASH) * k;
      data[i + j] = v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
    }
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .webp({ quality: 74, alphaQuality: 75, effort: 6 })
    .toFile(out);
  console.log(out, Math.round(statSync(out).size / 1024) + " KB");
}
