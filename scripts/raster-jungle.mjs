// Renders the jungle's SVG layers (scripts/gen-jungle.mjs) to WebP. The browser moves bitmaps
// cheaply; the SVGs, with their watercolour filters, would be re-painted on every frame of the
// opening and stall it.   node scripts/raster-jungle.mjs
import { mkdirSync, readdirSync, statSync } from "node:fs";
import sharp from "sharp";

const src = "assets-source/jungle", dir = "public/jungle";
mkdirSync(dir, { recursive: true });
for (const name of readdirSync(src).filter((n) => n.endsWith(".svg"))) {
  const out = `${dir}/${name.replace(".svg", ".webp")}`;
  await sharp(`${src}/${name}`, { density: 72 * 1.1 })
    .resize(660, 1760)
    .webp({ quality: 72, alphaQuality: 75, effort: 6 })
    .toFile(out);
  console.log(out, Math.round(statSync(out).size / 1024) + " KB");
}
