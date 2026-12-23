// The hero scroll's wax seal in the olive and gold of the hibiscus the date is scratched from
// (public/reveal/hibiscus.webp: olive #6b6936, veins #cca965), its wreath, monogram and #RAabta
// in the gold, from the wine-red original (public/scroll/hs-seal.webp, kept as it is). Each
// pixel takes its colour from how light it is on a ramp: the wax, from its shadows through the
// flower's olive (its middle) to its highlights, then the raised work, through the flower's gold.
// Usage: node scripts/recolor-seal.cjs   (writes public/scroll/hs-seal-hibiscus.webp)
const sharp = require("sharp");
const path = require("path");
const DIR = path.join(__dirname, "../public/scroll");
const OUT = "hs-seal-hibiscus.webp";

// lightness (0–255) → colour
const RAMP = [
  [0, [22, 21, 9]],
  [12, [54, 53, 26]],
  [30, [112, 110, 57]], // the wax, most of it about here: the flower's olive (a shade over, for its shadows)
  [45, [126, 123, 65]],
  [62, [143, 137, 76]], // its highlights
  [88, [166, 146, 83]],
  [125, [188, 156, 90]], // the raised work …
  [170, [204, 169, 101]], // … the flower's gold
  [220, [218, 184, 113]],
  [255, [234, 204, 140]],
];
const ramp = (l) => {
  for (let i = 1; i < RAMP.length; i++)
    if (l <= RAMP[i][0]) {
      const [l0, c0] = RAMP[i - 1], [l1, c1] = RAMP[i];
      const t = (l - l0) / (l1 - l0);
      return c0.map((v, k) => Math.round(v + (c1[k] - v) * t));
    }
  return RAMP[RAMP.length - 1][1];
};

(async () => {
  const { data, info } = await sharp(path.join(DIR, "hs-seal.webp")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = ramp(0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]);
    data[i] = r; data[i + 1] = g; data[i + 2] = b;
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(path.join(DIR, OUT));
  console.log(OUT, info.width, "x", info.height);
})();
