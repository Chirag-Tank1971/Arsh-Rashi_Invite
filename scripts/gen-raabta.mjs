// Paints the "#Raabta" scene: a Turkish palace at the end of a terracotta path, pools of lotuses
// either side, cypresses and a soft sky, in the watercolour manner of the jungle. The words are
// laid on the path in HTML (see .raabta in globals.css); this is only the painting.
//   node scripts/gen-raabta.mjs && node scripts/raster-raabta.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const W = 400, H = 866;
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r = rng(2027);
const f = (n) => Math.round(n * 10) / 10;

// ---- the palace ------------------------------------------------------------------------
const HZ = 452; // where the palace meets the water
const WALL = "url(#wall)", TRIM = "#a9482a", CREAM = "#fbe9cf", SHADE = "#8d3a22", DOME = "url(#dome)";

/** a pointed (Ottoman) arch opening, x centre, bottom y, width, height */
const arch = (x, y, w, h, fill, extra = "") =>
  `<path d="M${f(x - w / 2)} ${y}V${f(y - h + w * 0.55)}Q${f(x - w / 2)} ${f(y - h + w * 0.1)} ${x} ${f(y - h)}Q${f(x + w / 2)} ${f(y - h + w * 0.1)} ${f(x + w / 2)} ${f(y - h + w * 0.55)}V${y}Z" fill="${fill}" ${extra}/>`;

/** an onion-ish Ottoman dome on a drum, with a gold finial */
function dome(cx, base, rx, ry, drum) {
  let s = `<rect x="${f(cx - rx * 0.92)}" y="${f(base)}" width="${f(rx * 1.84)}" height="${drum}" fill="${WALL}"/>`;
  s += `<rect x="${f(cx - rx * 0.98)}" y="${f(base - 2)}" width="${f(rx * 1.96)}" height="4" fill="${TRIM}"/>`;
  for (let i = -2; i <= 2; i++) if (drum > 10) s += arch(cx + i * rx * 0.34, base + drum - 2, rx * 0.14, drum * 0.62, SHADE, `opacity=".7"`);
  s += `<path d="M${f(cx - rx)} ${f(base)}C${f(cx - rx)} ${f(base - ry * 1.05)} ${f(cx - rx * 0.25)} ${f(base - ry * 1.02)} ${cx} ${f(base - ry * 1.12)}C${f(cx + rx * 0.25)} ${f(base - ry * 1.02)} ${f(cx + rx)} ${f(base - ry * 1.05)} ${f(cx + rx)} ${f(base)}Z" fill="${DOME}"/>`;
  // ribs and a highlight
  s += `<path d="M${f(cx - rx * 0.45)} ${f(base)}Q${f(cx - rx * 0.38)} ${f(base - ry * 0.8)} ${cx} ${f(base - ry * 1.1)}M${f(cx + rx * 0.45)} ${f(base)}Q${f(cx + rx * 0.38)} ${f(base - ry * 0.8)} ${cx} ${f(base - ry * 1.1)}" stroke="#b07a2e" stroke-width=".8" fill="none" opacity=".55"/>`;
  s += `<ellipse cx="${f(cx - rx * 0.4)}" cy="${f(base - ry * 0.55)}" rx="${f(rx * 0.16)}" ry="${f(ry * 0.32)}" fill="#fff6dc" opacity=".55"/>`;
  s += finial(cx, base - ry * 1.12, rx > 30 ? 1.3 : 0.9);
  return s;
}
function finial(x, y, k) {
  return `<g fill="#c99a3e"><rect x="${f(x - 0.9 * k)}" y="${f(y - 16 * k)}" width="${f(1.8 * k)}" height="${f(16 * k)}"/>` +
    `<circle cx="${x}" cy="${f(y - 6 * k)}" r="${f(2.4 * k)}"/><circle cx="${x}" cy="${f(y - 11 * k)}" r="${f(1.8 * k)}"/>` +
    `<path d="M${x} ${f(y - 23 * k)}A${f(4 * k)} ${f(4 * k)} 0 1 0 ${f(x + 4 * k)} ${f(y - 17 * k)}A${f(3 * k)} ${f(3 * k)} 0 1 1 ${x} ${f(y - 23 * k)}Z"/></g>`;
}
/** a slender minaret with two balconies and a pencil cap */
function minaret(x, top, bottom) {
  const w = 11;
  let s = `<rect x="${f(x - w / 2)}" y="${top}" width="${w}" height="${bottom - top}" fill="${WALL}"/>`;
  s += `<rect x="${f(x - w / 2)}" y="${top}" width="3" height="${bottom - top}" fill="#fff1dc" opacity=".35"/>`;
  for (const b of [top + 40, top + 105]) {
    s += `<path d="M${f(x - 10)} ${b}H${f(x + 10)}L${f(x + 7)} ${b + 6}H${f(x - 7)}Z" fill="${TRIM}"/>`;
    s += `<rect x="${f(x - 10)}" y="${b - 5}" width="20" height="5" fill="${CREAM}" opacity=".9"/>`;
    s += `<path d="M${f(x - 10)} ${b - 5}V${b}M${f(x - 5)} ${b - 5}V${b}M${x} ${b - 5}V${b}M${f(x + 5)} ${b - 5}V${b}M${f(x + 10)} ${b - 5}V${b}" stroke="${TRIM}" stroke-width=".7"/>`;
  }
  s += `<path d="M${f(x - 6.5)} ${top}L${x} ${top - 46}L${f(x + 6.5)} ${top}Z" fill="${DOME}"/>`;
  s += `<rect x="${f(x - 7)}" y="${top - 1}" width="14" height="3" fill="${TRIM}"/>`;
  s += finial(x, top - 46, 0.7);
  return s;
}

function palace() {
  let s = `<g filter="url(#wc)">`;
  // a soft warm glow behind it
  s += `<ellipse cx="200" cy="330" rx="190" ry="140" fill="#ffd9a6" opacity=".35" filter="url(#wash)"/>`;
  s += minaret(58, 210, HZ) + minaret(342, 210, HZ);
  // the side wings, set back
  for (const [x0, x1] of [[66, 132], [268, 334]]) {
    s += `<rect x="${x0}" y="376" width="${x1 - x0}" height="${HZ - 376}" fill="${WALL}"/>`;
    s += `<rect x="${x0 - 2}" y="372" width="${x1 - x0 + 4}" height="5" fill="${TRIM}"/>`;
    for (let x = x0 + 11; x < x1 - 5; x += 15) s += arch(x, HZ - 6, 9, 40, CREAM) + arch(x, HZ - 6, 5.5, 34, SHADE, `opacity=".55"`);
  }
  s += dome(98, 374, 26, 26, 0) + dome(302, 374, 26, 26, 0);
  // the half domes and the great dome over the centre
  s += dome(146, 336, 30, 28, 8) + dome(254, 336, 30, 28, 8);
  s += dome(200, 300, 52, 50, 24);
  // the main block
  s += `<rect x="122" y="336" width="156" height="${HZ - 336}" fill="${WALL}"/>`;
  s += `<rect x="118" y="332" width="164" height="6" fill="${TRIM}"/>`;
  s += `<path d="M120 338H280" stroke="#e7b36d" stroke-width="1" stroke-dasharray="3 3"/>`;
  // upper row of small arched windows
  for (let x = 134; x <= 266; x += 14) if (Math.abs(x - 200) > 24) s += arch(x, 368, 7, 20, SHADE, `opacity=".7"`);
  // lower arcade
  for (let x = 138; x <= 262; x += 20) if (Math.abs(x - 200) > 26) s += arch(x, HZ - 4, 14, 52, CREAM) + arch(x, HZ - 4, 9, 44, SHADE, `opacity=".6"`);
  // the great gate: a tall portal in a cream frame, lit from within
  s += `<rect x="170" y="348" width="60" height="${HZ - 348}" fill="${CREAM}"/>`;
  s += `<path d="M170 348H230" stroke="${TRIM}" stroke-width="3"/>`;
  s += arch(200, HZ, 44, 92, TRIM);
  s += arch(200, HZ, 36, 84, "url(#door)");
  s += `</g>`;
  // the gate's glow, and a scatter of small lamp-lit windows
  s += `<ellipse cx="200" cy="420" rx="34" ry="44" fill="#ffd38a" opacity=".45" filter="url(#soft)"/>`;
  return s;
}

// ---- the trees ---------------------------------------------------------------------------
function cypress(x, base, h, w) {
  const top = base - h;
  let s = `<path d="M${x} ${top}C${f(x + w * 0.55)} ${f(top + h * 0.2)} ${f(x + w * 0.7)} ${f(top + h * 0.7)} ${f(x + w * 0.3)} ${base}H${f(x - w * 0.3)}C${f(x - w * 0.7)} ${f(top + h * 0.7)} ${f(x - w * 0.55)} ${f(top + h * 0.2)} ${x} ${top}Z" fill="url(#cyp)"/>`;
  // a few strokes of lighter foliage
  for (let i = 0; i < 7; i++) {
    const y = top + h * (0.15 + i * 0.11), dx = (r() - 0.6) * w * 0.4;
    s += `<path d="M${f(x + dx - w * 0.15)} ${f(y)}q${f(w * 0.2)} ${f(-h * 0.05)} ${f(w * 0.32)} ${f(h * 0.02)}" stroke="#6f8f4f" stroke-width="2" fill="none" opacity=".5"/>`;
  }
  return s;
}
function palm(x, base, h, lean) {
  const tx = x + lean, ty = base - h;
  // a ringed trunk, thick at the foot
  let s = `<path d="M${x - 9} ${base}Q${f(x + lean * 0.25 - 6)} ${f(base - h * 0.5)} ${f(tx - 3.5)} ${f(ty)}L${f(tx + 3.5)} ${f(ty)}Q${f(x + lean * 0.25 + 6)} ${f(base - h * 0.5)} ${x + 9} ${base}Z" fill="url(#bark)"/>`;
  for (let t = 0.06; t < 0.97; t += 0.045) {
    const cx = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * (x + lean * 0.25) + t * t * tx;
    const cy = base - h * t, w = 9 - 5.5 * t;
    s += `<path d="M${f(cx - w)} ${f(cy)}q${f(w)} ${f(2.2)} ${f(w * 2)} 0" stroke="#5a3f27" stroke-width=".8" fill="none" opacity=".6"/>`;
  }
  // fronds: long arching leaves with a midrib and cut edges
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * 1.05 + (i / (n - 1)) * Math.PI * 1.1 + (r() - 0.5) * 0.2, L = 62 + r() * 26;
    const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.45 + L * 0.42;
    const mx = tx + Math.cos(a) * L * 0.55, my = ty + Math.sin(a) * L * 0.55 - 10;
    const g = i % 3 === 0 ? "#3f6a35" : i % 3 === 1 ? "#5d8c45" : "#74a152";
    s += `<path d="M${f(tx)} ${f(ty)}Q${f(mx)} ${f(my - 9)} ${f(ex)} ${f(ey)}Q${f(mx)} ${f(my + 7)} ${f(tx)} ${f(ty)}Z" fill="${g}"/>`;
    s += `<path d="M${f(tx)} ${f(ty)}Q${f(mx)} ${f(my - 1)} ${f(ex)} ${f(ey)}" stroke="#2f5028" stroke-width=".9" fill="none" opacity=".7"/>`;
    for (let k = 0.25; k < 0.95; k += 0.12) {
      const px = (1 - k) * (1 - k) * tx + 2 * (1 - k) * k * mx + k * k * ex, py = (1 - k) * (1 - k) * ty + 2 * (1 - k) * k * (my - 1) + k * k * ey;
      s += `<path d="M${f(px)} ${f(py)}l${f(Math.cos(a + 1.3) * 7)} ${f(Math.sin(a + 1.3) * 7 + 3)}M${f(px)} ${f(py)}l${f(Math.cos(a - 1.3) * 7)} ${f(Math.sin(a - 1.3) * 7 + 3)}" stroke="${g}" stroke-width="2.2" stroke-linecap="round"/>`;
    }
  }
  s += `<circle cx="${f(tx - 3)}" cy="${f(ty + 4)}" r="3" fill="#8a5a2b"/><circle cx="${f(tx + 3)}" cy="${f(ty + 5)}" r="3" fill="#a06a32"/>`;
  return s;
}
function bush(cx, cy, w, h, greens, flowers) {
  let s = "";
  // dark mass first, then lighter leaf clumps, then single leaves catching the light
  for (let i = 0; i < Math.round(w / 9); i++) {
    const x = cx + (r() - 0.5) * w, y = cy + (r() - 0.2) * h, R = 10 + r() * h * 0.4;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${greens[3]}"/>`;
  }
  for (let i = 0; i < Math.round(w / 4); i++) {
    const x = cx + (r() - 0.5) * w, y = cy + (r() - 0.45) * h, R = 4 + r() * h * 0.2;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${greens[Math.floor(r() * 3)]}" opacity="${(0.7 + r() * 0.3).toFixed(2)}"/>`;
  }
  for (let i = 0; i < Math.round(w / 3); i++) {
    const x = cx + (r() - 0.5) * w, y = cy + (r() - 0.6) * h, a = r() * 360, L = 5 + r() * 6;
    s += `<path d="M0 0C${f(L * 0.4)} ${f(-L * 0.35)} ${f(L * 0.8)} ${f(-L * 0.2)} ${f(L)} 0C${f(L * 0.8)} ${f(L * 0.2)} ${f(L * 0.4)} ${f(L * 0.35)} 0 0Z" transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" fill="${greens[2 + Math.floor(r() * 3)]}"/>`;
  }
  for (let i = 0; i < Math.round(w / 9); i++) {
    const x = cx + (r() - 0.5) * w, y = cy + (r() - 0.6) * h * 0.9;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.8 + r() * 2.2)}" fill="${flowers[Math.floor(r() * flowers.length)]}"/>`;
  }
  return s;
}

// ---- the pools and lotuses ------------------------------------------------------------------
function lotus(x, y, k) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${k})">` +
    `<path d="M0 0C-5-3-6-9-3-14C-1-9 0-5 0 0ZM0 0C5-3 6-9 3-14C1-9 0-5 0 0Z" fill="#e9879c"/>` +
    `<path d="M0 0C-2-5-2-11 0-16C2-11 2-5 0 0Z" fill="#f6b4c2"/>` +
    `<path d="M0 0C-7-1-11-5-12-9C-7-8-3-5 0 0ZM0 0C7-1 11-5 12-9C7-8 3-5 0 0Z" fill="#d96f88"/></g>`;
}
function pad(x, y, rx) {
  return `<path d="M${f(x)} ${f(y)}L${f(x + rx)} ${f(y - rx * 0.12)}A${f(rx)} ${f(rx * 0.38)} 0 1 1 ${f(x + rx * 0.9)} ${f(y + rx * 0.16)}Z" fill="${r() > 0.5 ? "#6f9a55" : "#87ad63"}"/>`;
}

// ---- the path ---------------------------------------------------------------------------
// from the gate (narrow, at the horizon) to the bottom of the picture (wide)
const PX0 = 182, PX1 = 218, PB0 = -70, PB1 = 470;
const lerp = (a, b, t) => a + (b - a) * t;
function path() {
  let s = `<path d="M${PX0} ${HZ}H${PX1}L${PB1} ${H}H${PB0}Z" fill="url(#path)"/>`;
  // flagstone courses, closer together towards the palace
  s += `<g stroke="#9b4528" stroke-width=".9" opacity=".45" fill="none">`;
  for (let i = 1; i < 26; i++) {
    const t = Math.pow(i / 26, 1.9), y = lerp(HZ, H, t);
    s += `<path d="M${f(lerp(PX0, PB0, t))} ${f(y)}H${f(lerp(PX1, PB1, t))}"/>`;
  }
  for (let j = 1; j < 8; j++) {
    const a = lerp(PX0, PX1, j / 8), b = lerp(PB0, PB1, j / 8);
    s += `<path d="M${f(a)} ${HZ}L${f(b)} ${H}"/>`;
  }
  s += `</g>`;
  // cream stone kerbs
  s += `<path d="M${PX0} ${HZ}L${PB0} ${H}M${PX1} ${HZ}L${PB1} ${H}" stroke="#f6dcb8" stroke-width="6"/>`;
  s += `<path d="M${PX0 - 2} ${HZ}L${PB0 - 14} ${H}M${PX1 + 2} ${HZ}L${PB1 + 14} ${H}" stroke="#c98a5c" stroke-width="1.5" opacity=".6"/>`;
  // the gate's light spilling down the path
  s += `<path d="M${PX0} ${HZ}H${PX1}L300 ${H}H100Z" fill="url(#spill)"/>`;
  return s;
}

function pools() {
  let s = "";
  for (const side of [-1, 1]) {
    // a water trapezoid between the path's kerb and the garden edge
    const inner = side < 0 ? `${PX0 - 8} ${HZ + 4}L${lerp(PX0, PB0, 0.45) - 14} ${lerp(HZ, H, 0.45)}` : `${PX1 + 8} ${HZ + 4}L${lerp(PX1, PB1, 0.45) + 14} ${lerp(HZ, H, 0.45)}`;
    const outer = side < 0 ? `-10 ${lerp(HZ, H, 0.45)}L-10 ${HZ + 4}` : `410 ${lerp(HZ, H, 0.45)}L410 ${HZ + 4}`;
    s += `<path d="M${inner}L${outer}Z" fill="url(#water)"/>`;
  }
  // the palace's reflection, softened
  // ripples
  s += `<g stroke="#ffffff" stroke-width="1.1" opacity=".6" stroke-linecap="round">`;
  for (let i = 0; i < 26; i++) {
    const y = HZ + 10 + r() * 150, side = r() > 0.5 ? 1 : -1;
    const x = side < 0 ? 10 + r() * 130 : 260 + r() * 130, l = 8 + r() * 16;
    s += `<path d="M${f(x)} ${f(y)}h${f(l)}"/>`;
  }
  s += `</g>`;
  // lily pads and lotuses, larger as they come nearer
  for (let i = 0; i < 22; i++) {
    const t = r(), y = HZ + 16 + t * 150, k = 0.45 + t * 0.9;
    const side = i % 2 ? 1 : -1;
    const x = side < 0 ? 8 + r() * (150 - t * 70) : 392 - r() * (150 - t * 70);
    s += pad(x, y, 7 * k + r() * 3);
    if (r() > 0.45) s += lotus(x + 4 * k, y - 1, k * 0.75);
  }
  return s;
}

// ---- the whole picture ----------------------------------------------------------------------
const DEFS = `<defs>
  <filter id="wc" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="11"/>
    <feDisplacementMap in="SourceGraphic" scale="2.2"/>
  </filter>
  <filter id="wash" x="-30%" y="-30%" width="160%" height="160%">
    <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="3"/>
    <feDisplacementMap in="SourceGraphic" scale="30" result="d"/>
    <feGaussianBlur in="d" stdDeviation="9"/>
  </filter>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>
  <filter id="paper" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5"/>
    <feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .18  0 0 0 .09 0"/>
  </filter>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fdfaf5"/><stop offset=".55" stop-color="#fbeedd"/><stop offset="1" stop-color="#f6dcc0"/>
  </linearGradient>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e48e5e"/><stop offset="1" stop-color="#c9653d"/>
  </linearGradient>
  <linearGradient id="dome" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#f3cf86"/><stop offset=".5" stop-color="#e3a95a"/><stop offset="1" stop-color="#b8782f"/>
  </linearGradient>
  <linearGradient id="door" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7a2c18"/><stop offset=".55" stop-color="#d9823f"/><stop offset="1" stop-color="#ffd38a"/>
  </linearGradient>
  <linearGradient id="path" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d77a4c"/><stop offset=".5" stop-color="#c8603b"/><stop offset="1" stop-color="#b24f30"/>
  </linearGradient>
  <linearGradient id="spill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffe6b8" stop-opacity=".6"/><stop offset=".6" stop-color="#ffe6b8" stop-opacity=".12"/><stop offset="1" stop-color="#ffe6b8" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#cfe3dd"/><stop offset="1" stop-color="#8fbcb8"/>
  </linearGradient>
  <linearGradient id="cyp" x1="0" x2="1">
    <stop offset="0" stop-color="#2f4a2c"/><stop offset=".5" stop-color="#4b6a3a"/><stop offset="1" stop-color="#2a4127"/>
  </linearGradient>
  <linearGradient id="bark" x1="0" x2="1">
    <stop offset="0" stop-color="#6d5034"/><stop offset="1" stop-color="#9a7650"/>
  </linearGradient>
  <linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#b9cf93"/><stop offset="1" stop-color="#7fa35e"/>
  </linearGradient>
</defs>`;
const layer = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${DEFS}${body}</svg>`;
const out = {};

// ---- base: sky, horizon, lawn and the lotus pools (everything that is there from the start) ----
let s = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
s += `<g filter="url(#wash)">` +
  [[70, 120, 70], [320, 90, 80], [210, 170, 60], [380, 220, 50], [20, 250, 50]].map(([x, y, R]) =>
    `<ellipse cx="${x}" cy="${y}" rx="${R}" ry="${f(R * 0.35)}" fill="#ffffff" opacity=".85"/>`).join("") +
  `<ellipse cx="200" cy="${HZ - 10}" rx="260" ry="60" fill="#f7d4b0" opacity=".5"/></g>`;
s += `<g filter="url(#wash)" opacity=".7">` + Array.from({ length: 12 }, (_, i) =>
  `<ellipse cx="${f(i * 36 + r() * 10)}" cy="${f(HZ - 18 - r() * 18)}" rx="${f(24 + r() * 14)}" ry="${f(22 + r() * 14)}" fill="${["#9db57a", "#86a368", "#a9bf86"][i % 3]}"/>`).join("") + `</g>`;
s += `<path d="M-10 ${HZ}H410V${H}H-10Z" fill="url(#lawn)"/>`;
s += `<g filter="url(#wc)">${pools()}</g>`;
s += `<rect width="${W}" height="${H}" filter="url(#paper)"/>`;
out.base = s;

// ---- the palace, with the two cypresses that stand behind it; it rises from behind the water ----
out.palace = `<g filter="url(#wc)">` + cypress(150, HZ + 2, 120, 18) + cypress(250, HZ + 2, 118, 18) + `</g>` + palace();

// ---- the terracotta path, which unrolls from the gate ----
out.path = `<g filter="url(#wc)">${path()}</g>`;

// ---- either side: a cypress, a palm and the flowering bushes, which slide in from the edges ----
const greens = ["#3f6a35", "#557f40", "#6d9a4f", "#2f5530", "#86ad62"];
const blooms = ["#f2a7b8", "#e9879c", "#fbd27a", "#ffffff", "#f6b26b"];
out.left = `<g filter="url(#wc)">` + cypress(28, HZ + 4, 170, 26) + palm(-4, 790, 400, 52) +
  bush(26, 700, 100, 36, greens, blooms) + bush(18, 815, 180, 80, greens, blooms) + `</g>`;
out.right = `<g filter="url(#wc)">` + cypress(372, HZ + 4, 176, 26) + palm(404, 800, 380, -50) +
  bush(374, 708, 100, 36, greens, blooms) + bush(382, 820, 180, 80, greens, blooms) + `</g>`;

mkdirSync("assets-source/raabta", { recursive: true });
for (const [name, body] of Object.entries(out)) {
  const svg = layer(body);
  writeFileSync(`assets-source/raabta/${name}.svg`, svg);
  console.log(`assets-source/raabta/${name}.svg`, Math.round(svg.length / 1024) + " KB");
}