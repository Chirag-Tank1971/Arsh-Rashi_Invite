// Paints the watercolour SVGs (src/lib/heartArt.ts, src/lib/doorArt.ts) into images in public/art,
// so the browser shows pictures instead of running heavy SVG filters on every frame.
// Run after changing either painting:  node scripts/paint-art.mjs
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".paint-art-"));
for (const name of ["watercolor", "heartArt", "doorArt"]) {
  const src = fs.readFileSync(path.join(root, "src/lib", `${name}.ts`), "utf8");
  const { outputText } = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  fs.writeFileSync(path.join(tmp, `${name}.js`), outputText);
}
const require = createRequire(path.join(tmp, "x.js"));
const { heartArt } = require("./heartArt.js");
const { doorArt } = require("./doorArt.js");

const out = path.join(root, "public/art");
fs.mkdirSync(out, { recursive: true });
const svgOf = (dataUrl) => Buffer.from(decodeURIComponent(dataUrl.slice(dataUrl.indexOf(",") + 1)));

const jobs = [
  ["heart-foil", svgOf(heartArt("cover")), 720, 720],
  ["heart-card", svgOf(heartArt("sky")), 720, 720],
  // the door is drawn "slice" (cropped to fill), so render the whole 200×800 leaf
  ["door-left", Buffer.from(doorArt("left").replace('preserveAspectRatio="xMidYMid slice"', 'width="500" height="2000"')), 500, 2000],
  ["door-right", Buffer.from(doorArt("right").replace('preserveAspectRatio="xMidYMid slice"', 'width="500" height="2000"')), 500, 2000],
];
for (const [name, svg, w, h] of jobs) {
  const info = await sharp(svg, { density: 72 * (w / (name.startsWith("door") ? 500 : 600)) })
    .resize(w, h)
    .webp({ quality: name.startsWith("door") ? 78 : 86, alphaQuality: 90, effort: 6 })
    .toFile(path.join(out, `${name}.webp`));
  console.log(name, info.width, info.height, Math.round(info.size / 1024) + " KB");
}
fs.rmSync(tmp, { recursive: true, force: true });
