// Draws the opening's jungle (components/Jungle.tsx) as SVG files in assets-source/jungle:
// for each side a back layer (a tree with its canopy), a vine layer (vines hanging from the
// top) and a front layer (big leaves and ferns close to the eye). All shapes are generated
// from a fixed seed, so the files are the same every run.
//   node scripts/gen-jungle.mjs && node scripts/raster-jungle.mjs  (the page uses the WebP renders)
import { mkdirSync, writeFileSync } from "node:fs";

const W = 600, H = 1600; // one side: the outer edge of the screen at x = 0

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n) => Math.round(n * 10) / 10;

// a tapered limb along a centre line: a closed outline from w0 at the base to w1 at the tip
function tube(pts, w0, w1) {
  const L = [], R = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * (i / (pts.length - 1))) / 2;
    L.push([p[0] - (dy / len) * w, p[1] + (dx / len) * w]);
    R.push([p[0] + (dy / len) * w, p[1] - (dx / len) * w]);
  });
  const all = [...L, ...R.reverse()];
  return "M" + all.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + "Z";
}

const DEFS = `
<defs>
  <filter id="wc" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/>
    <feDisplacementMap in="SourceGraphic" scale="5"/>
  </filter>
  <filter id="wash" x="-30%" y="-30%" width="160%" height="160%">
    <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="3"/>
    <feDisplacementMap in="SourceGraphic" scale="40" result="d"/>
    <feGaussianBlur in="d" stdDeviation="10"/>
  </filter>
  <linearGradient id="bark" x1="0" x2="1">
    <stop offset="0" stop-color="#4f3520"/><stop offset=".55" stop-color="#7a5636"/><stop offset="1" stop-color="#5e3f26"/>
  </linearGradient>
  <g id="lf"><path d="M0 0C7-7 8-21 0-32C-8-21-7-7 0 0Z"/><path d="M0-1V-28" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".9"/></g>
  <g id="lr"><path d="M0 0C9-5 11-17 0-24C-11-17-9-5 0 0Z"/><path d="M0-1V-21" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width=".8"/></g>
  <g id="ll"><path d="M0 0C5-9 6-28 1-42C-5-28-6-9 0 0Z"/><path d="M0-1Q1-20 1-38" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".8"/></g>
  <g id="fl"><circle r="3.2" cx="0" cy="-4"/><circle r="3.2" cx="3.8" cy="-1.2"/><circle r="3.2" cx="2.4" cy="3.3"/><circle r="3.2" cx="-2.4" cy="3.3"/><circle r="3.2" cx="-3.8" cy="-1.2"/><circle r="1.6" fill="#e9c35a"/></g>
</defs>`;

const i0 = (n) => Math.round(n);
const leaf = (id, x, y, rot, s, fill) =>
  `<use href="#${id}" transform="translate(${i0(x)} ${i0(y)})rotate(${i0(rot)})scale(${Math.round(s * 100) / 100})"${fill ? ` fill="${fill}"` : ""}/>`;

// Leaves are collected per colour and written as one <g fill> per colour, darkest first, so the
// light falls on the top of every clump and the files stay small.
function painter() {
  const byColour = new Map();
  return {
    add(colour, s) { (byColour.get(colour) ?? byColour.set(colour, []).get(colour)).push(s); },
    out(order) { return order.map((c) => (byColour.has(c) ? `<g fill="${c}" fill-opacity=".93">${byColour.get(c).join("")}</g>` : "")).join(""); },
  };
}
const LEAVES = ["lf", "lf", "lr", "ll"];
// a clump of leaves round a centre, pointing outwards, lighter towards the top (the light)
function cluster(p, r, cx, cy, R, n, palette, scale = [1.1, 2.1]) {
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.85;
    const up = (cy - y) / R; // -1 .. 1, higher is lighter
    const k = Math.max(0, Math.min(palette.length - 1, Math.floor(((up + 1) / 2) * palette.length + (r() - 0.5) * 2.5)));
    const rot = (a * 180) / Math.PI + 90 + (r() - 0.5) * 60;
    p.add(palette[k], leaf(LEAVES[Math.floor(r() * LEAVES.length)], x, y, rot, scale[0] + r() * (scale[1] - scale[0])));
  }
}
// soft wet washes of green behind the clumps, as a watercolourist lays in the mass first
function washes(r, spots, colours) {
  return `<g filter="url(#wash)">` + spots.map(([cx, cy, R]) =>
    `<ellipse cx="${i0(cx)}" cy="${i0(cy)}" rx="${i0(R * (0.8 + r() * 0.3))}" ry="${i0(R * (0.65 + r() * 0.25))}" fill="${colours[Math.floor(r() * colours.length)]}" fill-opacity="${(0.3 + r() * 0.2).toFixed(2)}"/>`).join("") + `</g>`;
}

function blossoms(r, spots, n, colors) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const [cx, cy, R] = spots[Math.floor(r() * spots.length)];
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R * 0.8;
    out += leaf("fl", cx + Math.cos(a) * d, cy + Math.sin(a) * d, r() * 72, 0.8 + r() * 0.6, colors[Math.floor(r() * colors.length)]);
  }
  return out;
}

function back(seed) {
  const r = rng(seed);
  const dark = ["#24482b", "#2d5a36", "#356b3e", "#3f7a46", "#4c8a4f", "#5e9a58", "#74ad66"];
  const j = (v) => v + (r() - 0.5) * 30;
  const spots = [[60, 60, 170], [230, 80, 150], [420, 120, 140], [565, 60, 110], [330, 210, 130], [150, 250, 150], [440, 380, 140], [250, 430, 130], [70, 520, 140], [380, 560, 110], [560, 520, 90], [180, 700, 130], [60, 830, 140], [410, 820, 150], [280, 910, 120], [560, 960, 90], [120, 1060, 140], [280, 1170, 120], [60, 1290, 130], [170, 1430, 150], [40, 1560, 140], [470, 1290, 80]];
  const placed = spots.map(([cx, cy, R]) => [j(cx), j(cy), R]);
  // the washes first, then the tree over them, then the leaves
  let s = washes(r, placed, dark.slice(1, 5)) + `<g filter="url(#wc)">`;
  // the tree: a trunk up the outer edge, limbs reaching in towards the middle
  s += `<g fill="url(#bark)">`;
  s += `<path d="${tube([[30, 1640], [55, 1400], [85, 1150], [100, 900], [95, 650], [70, 400], [45, 150], [30, -30]], 74, 34)}"/>`;
  s += `<path d="${tube([[90, 1000], [200, j(930)], [320, j(860)], [410, j(820)]], 26, 7)}"/>`;
  s += `<path d="${tube([[80, 560], [190, j(470)], [300, j(420)], [440, j(380)]], 24, 6)}"/>`;
  s += `<path d="${tube([[55, 300], [150, j(230)], [260, j(180)], [360, j(170)]], 18, 5)}"/>`;
  s += `<path d="${tube([[95, 1250], [180, j(1210)], [280, j(1170)]], 18, 5)}"/>`;
  s += `</g>`;
  s += `<path d="M48 1500C60 1300 82 1120 92 940M70 720C80 560 64 420 46 260" fill="none" stroke="#3a2614" stroke-opacity=".35" stroke-width="3"/>`;
  const p = painter();
  for (const [cx, cy, R] of placed) cluster(p, r, cx, cy, R, Math.round((R * R) / 190), dark);
  s += p.out(dark);
  s += blossoms(r, spots, 26, ["#fffaf0", "#fff4f4", "#f7c9cf"]);
  return s + `</g>`;
}

function vines(seed) {
  const r = rng(seed);
  const greens = ["#3f7a46", "#4f8f4c", "#62a058", "#7db56a"];
  let s = `<g filter="url(#wc)">`;
  // a band of foliage along the top, for the vines to hang from
  const p = painter();
  for (let x = -20; x <= W + 20; x += 60) cluster(p, r, x + (r() - 0.5) * 30, 18 + r() * 25, 75, 30, greens, [1, 1.7]);
  s += p.out(greens);
  for (const x0 of [40, 115, 190, 265, 340, 410, 480, 560]) {
    const len = 380 + r() * 820, A = 10 + r() * 18, ph = r() * 6.28, x = (y) => x0 + A * Math.sin(y / 110 + ph);
    let d = `M${f(x(0))} 0`;
    for (let y = 20; y <= len; y += 20) d += `L${f(x(y))} ${y}`;
    // the tendril at the end curls round
    const ex = x(len), sgn = r() < 0.5 ? -1 : 1;
    d += `C${f(ex + sgn * 14)} ${f(len + 10)} ${f(ex + sgn * 12)} ${f(len + 24)} ${f(ex)} ${f(len + 20)}`;
    s += `<path d="${d}" fill="none" stroke="#56703a" stroke-width="2.2" stroke-linecap="round"/>`;
    let side = 1;
    for (let y = 26; y < len - 6; y += 22 + r() * 12) {
      side = -side;
      const k = Math.floor(r() * greens.length);
      s += leaf(r() < 0.6 ? "lr" : "lf", x(y), y, 180 + side * (45 + r() * 30), 0.55 + r() * 0.4, greens[k]);
    }
  }
  return s + `</g>`;
}

function fern(r, x0, y0, ang, len, palette) {
  // a frond: a curving stem with pairs of leaflets, shorter towards the tip
  let s = "", px = x0, py = y0, a = ang;
  const n = Math.round(len / 24);
  let stem = `M${f(px)} ${f(py)}`;
  for (let i = 0; i < n; i++) {
    a += 0.035;
    px += Math.cos(a) * 24; py += Math.sin(a) * 24;
    stem += `L${f(px)} ${f(py)}`;
    const t = 1 - i / n, deg = (a * 180) / Math.PI;
    const c = palette[Math.floor(r() * palette.length)];
    s += leaf("lf", px, py, deg + 90 - 62, 0.55 + 1.15 * t, c);
    s += leaf("lf", px, py, deg + 90 + 62, 0.55 + 1.15 * t, c);
  }
  return `<path d="${stem}" fill="none" stroke="#3d6a34" stroke-width="2.4" stroke-linecap="round"/>` + s;
}

function front(seed) {
  const r = rng(seed);
  const bright = ["#3f7a46", "#4f8f4c", "#62a058", "#7db56a", "#99c77d"];
  let s = `<g filter="url(#wc)">`;
  s += fern(r, -10, 1640, -1.05, 620, bright);
  s += fern(r, -30, 1180, -0.55, 470, bright);
  s += fern(r, 60, 1660, -1.35, 520, bright);
  const p = painter();
  cluster(p, r, 0, 1600, 280, 50, bright, [2.6, 4.4]);
  cluster(p, r, -20, 820, 190, 28, bright, [2.4, 3.8]);
  cluster(p, r, 10, -10, 230, 36, bright, [2.6, 4.2]);
  cluster(p, r, 330, 1640, 170, 24, bright, [2.2, 3.4]);
  return s + p.out(bright) + `</g>`;
}

function file(body, mirror) {
  const g = mirror ? `<g transform="translate(${W} 0) scale(-1 1)">${body}</g>` : body;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${DEFS}${g}</svg>\n`;
}

mkdirSync("assets-source/jungle", { recursive: true });
const out = {
  "back-l": file(back(11), false), "back-r": file(back(23), true),
  "vines-l": file(vines(31), false), "vines-r": file(vines(47), true),
  "front-l": file(front(53), false), "front-r": file(front(67), true),
};
for (const [name, svg] of Object.entries(out)) {
  writeFileSync(`assets-source/jungle/${name}.svg`, svg);
  console.log(name, (svg.length / 1024).toFixed(0) + " KB");
}
