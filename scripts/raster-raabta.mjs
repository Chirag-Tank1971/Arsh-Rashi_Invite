// Renders the "#Raabta" painting's layers (scripts/gen-raabta.mjs) to WebP: the base is opaque,
// the palace, path and side trees are cut-outs laid over it.   node scripts/raster-raabta.mjs
import { mkdirSync, readdirSync, statSync } from "node:fs";
import sharp from "sharp";

const src = "assets-source/raabta", dir = "public/raabta";
mkdirSync(dir, { recursive: true });
for (const name of readdirSync(src).filter((n) => n.endsWith(".svg"))) {
  const out = `${dir}/${name.replace(".svg", ".webp")}`;
  await sharp(`${src}/${name}`, { density: 72 * 2.25 })
    .resize(900, 1949)
    .webp({ quality: 74, alphaQuality: 80, effort: 6 })
    .toFile(out);
  console.log(out, Math.round(statSync(out).size / 1024) + " KB");
}
