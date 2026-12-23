// The moving bits laid on the function cards (components/CardLife.tsx, image.life in wedding.ts):
//   mehendi: each lantern cut out of the painting (mehendi-lantern-N.webp), to swing on its chain,
//            and the wall behind them painted in (mehendi-wall.webp), so nothing shows twice
//   haldi:   the trees down each side (haldi-trees-l/r.webp), to sway; each runs a few pixels past
//            the picture's edge (its edge mirrored), so swaying never bares the picture beneath
//   haldi:   marigolds and loose petals cut out of the painting (haldi-marigolds.webp), to shower
//            down from those trees
//   cocktail: wisps of stage smoke (cocktail-smoke.webp), to roll in round the dancers' feet
//   cocktail, wedding: where the painted stars are, to twinkle (printed, for wedding.ts)
// Usage: node scripts/card-life.cjs public/events/life [mehendi|haldi|marigolds|smoke|stars]
// It prints the values for wedding.ts.
const sharp = require("sharp");
const path = require("path");
const EV = path.join(__dirname, "../public/events");
const OUT = process.argv[2];
const pct = (v, of) => Math.round((v / of) * 10000) / 100;

const load = async (file) => {
  const { data, info } = await sharp(path.join(EV, file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, W: info.width, H: info.height };
};
const webp = (buf, w, h, file, q = 88) =>
  sharp(buf, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: q, alphaQuality: 90, effort: 6 }).toFile(path.join(OUT, file));

// ---------------- mehendi: the lanterns ----------------
// Each, measured on the painting (1080 × 2340): where its chain hangs from, and its outline as
// [row, left, right] from its cap down to its tip (the outline between rows is straight)
const LANTERNS = [
  { pivot: [190, 104], rows: [[197, 186, 194], [205, 179, 200], [213, 172, 207], [220, 167, 212], [230, 166, 213], [236, 158, 220], [246, 150, 226], [260, 147, 229], [275, 148, 229], [288, 155, 224], [295, 165, 224], [305, 168, 223], [313, 176, 214], [325, 183, 208], [338, 190, 200], [352, 193, 198]] },
  { pivot: [300, 240], rows: [[587, 296, 305], [600, 287, 312], [615, 277, 322], [630, 262, 337], [650, 255, 347], [670, 257, 345], [685, 270, 332], [700, 280, 325], [715, 287, 312], [730, 292, 307], [755, 295, 306]] },
  { pivot: [381, 403], rows: [[487, 375, 387], [500, 366, 395], [515, 352, 407], [530, 342, 417], [545, 340, 420], [560, 346, 415], [572, 357, 402], [585, 365, 395], [600, 375, 387], [621, 377, 385]] },
  { pivot: [778, 98], rows: [[270, 777, 785], [280, 770, 790], [290, 762, 798], [300, 748, 812], [320, 737, 820], [337, 735, 822], [353, 740, 818], [363, 753, 807], [377, 760, 798], [390, 770, 792], [400, 775, 785], [416, 777, 782]] },
  { pivot: [670, 428], rows: [[470, 665, 675], [480, 656, 684], [492, 646, 694], [507, 639, 700], [520, 639, 700], [532, 645, 695], [545, 655, 685], [560, 662, 677], [578, 667, 673]] },
  { pivot: [735, 478], rows: [[482, 729, 741], [500, 729, 741], [525, 722, 750], [545, 712, 760], [550, 707, 762], [560, 702, 765], [570, 695, 772], [585, 694, 774], [605, 699, 770], [615, 712, 757], [630, 720, 750], [645, 727, 742], [661, 731, 739]] },
  { pivot: [794, 562], rows: [[570, 789, 799], [582, 789, 799], [600, 782, 806], [620, 775, 814], [635, 770, 818], [647, 766, 822], [655, 769, 820], [710, 769, 820], [720, 766, 822], [730, 772, 816], [740, 782, 807], [750, 789, 799], [761, 792, 797]] },
];
const CHAIN = 3.5; // the chain's half-width, px
const RIM = 2.5; // the outline taken this far out, for its dark edge

async function mehendi() {
  const { data, W, H } = await load("mehendi.webp");
  const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  const config = [];
  const fill = new Uint8Array(W * H); // where the wall is painted in: all the lanterns, a little wider
  const lanternA = [];
  for (const [n, L] of LANTERNS.entries()) {
    const rows = L.rows, [pvx, pvy] = L.pivot;
    const top = rows[0][0], bot = rows[rows.length - 1][0];
    const edge = (y) => { // left and right at row y
      for (let i = 1; i < rows.length; i++) if (y <= rows[i][0]) {
        const [y0, l0, r0] = rows[i - 1], [y1, l1, r1] = rows[i], t = (y - y0) / (y1 - y0 || 1);
        return [l0 + (l1 - l0) * t, r0 + (r1 - r0) * t];
      }
      return [rows[rows.length - 1][1], rows[rows.length - 1][2]];
    };
    const capX = (rows[0][1] + rows[0][2]) / 2;
    // coverage of one pixel
    const cover = (x, y) => {
      if (y >= top - 1 && y <= bot + RIM) {
        const [l, r] = edge(Math.min(bot, Math.max(top, y)));
        const v = Math.min(x - (l - RIM), (r + RIM) - x, y - (top - 1.5), bot + RIM + 0.5 - y);
        return Math.max(0, Math.min(1, v));
      }
      if (y >= pvy - 2 && y < top) { // the chain, straight from where it hangs to the cap
        const cx = pvx + (capX - pvx) * (y - pvy) / (top - pvy);
        return Math.max(0, Math.min(1, CHAIN + 0.5 - Math.abs(x - cx), y - (pvy - 2.5)));
      }
      return 0;
    };
    const x0 = Math.floor(Math.min(pvx - CHAIN, ...rows.map((r) => r[1])) - RIM - 2);
    const x1 = Math.ceil(Math.max(pvx + CHAIN, ...rows.map((r) => r[2])) + RIM + 2);
    const y0 = pvy - 4, y1 = bot + Math.ceil(RIM) + 2;
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const A = new Float32Array(w * h);
    const buf = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const a = cover(x0 + x, y0 + y), p = px(x0 + x, y0 + y), d = (y * w + x) * 4;
      A[y * w + x] = a;
      buf[d] = p[0]; buf[d + 1] = p[1]; buf[d + 2] = p[2]; buf[d + 3] = Math.round(a * 255);
      if (a > 0) fill[(y0 + y) * W + x0 + x] = 1;
    }
    lanternA.push({ A, x0, y0, w, h });
    await webp(buf, w, h, `mehendi-lantern-${n + 1}.webp`, 90);
    // where the lantern sits, in % of the picture; where it hangs from, in % of that box
    const len = (top + bot) / 2 - pvy; // pivot to the lantern's middle, px
    config.push({
      src: `/events/life/mehendi-lantern-${n + 1}.webp`,
      area: [pct(x0, W), pct(y0, H), pct(w, W), pct(h, H)],
      pivot: [pct(pvx - x0 + 0.5, w), pct(pvy - y0, h)],
      // a swing of about 9 px at the lantern's middle; a longer chain swings slower
      deg: Math.round((Math.atan(9 / len) * 180 / Math.PI) * 10) / 10,
      dur: Math.round((2.6 + len / 160) * 10) / 10,
    });
  }
  // the wall behind: the lanterns' places, 2 px wider, painted in from around them
  const grow = (M, r) => {
    const out = new Uint8Array(M.length);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (M[y * W + x])
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const xx = x + dx, yy = y + dy;
        if (dx * dx + dy * dy <= r * r && xx >= 0 && yy >= 0 && xx < W && yy < H) out[yy * W + xx] = 1;
      }
    return out;
  };
  const F = grow(fill, 2);
  const img = new Float32Array(W * H * 3);
  for (let k = 0; k < W * H; k++) for (let c = 0; c < 3; c++) img[k * 3 + c] = data[k * 3 + c];
  // layer by layer from the edge in: each pixel the mean of its known neighbours …
  const known = Uint8Array.from(F, (v) => 1 - v);
  for (let left = F.reduce((s, v) => s + v, 0); left > 0;) {
    const next = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const k = y * W + x; if (known[k]) continue;
      let s0 = 0, s1 = 0, s2 = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const kk = k + dy * W + dx; if (!known[kk]) continue;
        s0 += img[kk * 3]; s1 += img[kk * 3 + 1]; s2 += img[kk * 3 + 2]; n++;
      }
      if (n >= 2) next.push([k, s0 / n, s1 / n, s2 / n]);
    }
    if (!next.length) break;
    for (const [k, a, b, c] of next) { img[k * 3] = a; img[k * 3 + 1] = b; img[k * 3 + 2] = c; known[k] = 1; left--; }
  }
  // … then smoothed, the edge held, so no streaks
  const inF = []; for (let k = 0; k < W * H; k++) if (F[k]) inF.push(k);
  for (let it = 0; it < 60; it++) for (const k of inF) for (let c = 0; c < 3; c++)
    img[k * 3 + c] = (img[(k - 1) * 3 + c] + img[(k + 1) * 3 + c] + img[(k - W) * 3 + c] + img[(k + W) * 3 + c]) / 4;
  // the patch: the painted-in wall, fading out past it (there it is the painting itself)
  let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
  for (const k of inF) { const x = k % W, y = (k - x) / W; bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
  bx0 -= 4; by0 -= 4; bx1 += 4; by1 += 4;
  const pw = bx1 - bx0 + 1, ph = by1 - by0 + 1;
  const F2 = grow(F, 3);
  const patch = Buffer.alloc(pw * ph * 4);
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
    const k = (by0 + y) * W + bx0 + x, d = (y * pw + x) * 4;
    const a = F[k] ? 1 : F2[k] ? 0.5 : 0;
    for (let c = 0; c < 3; c++) patch[d + c] = Math.max(0, Math.min(255, Math.round(img[k * 3 + c])));
    patch[d + 3] = Math.round(a * 255);
  }
  await webp(patch, pw, ph, "mehendi-wall.webp", 90);
  console.log("mehendi wall", JSON.stringify([pct(bx0, W), pct(by0, H), pct(pw, W), pct(ph, H)]));
  console.log("mehendi swing", JSON.stringify(config, null, 1));
  return { img, W, H, bx0, by0, pw, ph };
}

// ---------------- haldi: the trees down each side ----------------
const TREES = { top: 230, bottom: 930, inner: 192, pad: 14, feather: 34 }; // px on the 738 × 1600 picture
async function haldi() {
  const { data, W, H } = await load("haldi-couple.webp");
  const { top, bottom, inner, pad, feather } = TREES;
  const h = bottom - top, w = inner + pad;
  for (const side of ["l", "r"]) {
    const buf = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      // the picture's column under this one: the left sprite starts pad px past the left edge,
      // the right one runs pad px past the right edge; past the edge, the edge mirrored
      let sx = side === "l" ? x - pad : W - inner + x;
      if (sx < 0) sx = -sx - 1;
      else if (sx >= W) sx = 2 * W - sx - 1;
      const s = ((top + y) * W + sx) * 3, d = (y * w + x) * 4;
      buf[d] = data[s]; buf[d + 1] = data[s + 1]; buf[d + 2] = data[s + 2];
      // fading toward the middle of the picture, and at top and bottom
      const fromInner = side === "l" ? w - 1 - x : x;
      const a = Math.min(1, fromInner / feather, y / 20, (h - 1 - y) / 20);
      buf[d + 3] = Math.round(Math.max(0, a) * 255);
    }
    await webp(buf, w, h, `haldi-trees-${side}.webp`, 86);
  }
  const area = (side) => side === "l"
    ? [pct(-pad, W), pct(top, H), pct(w, W), pct(h, H)]
    : [pct(W - inner, W), pct(top, H), pct(w, W), pct(h, H)];
  console.log("haldi sway", JSON.stringify([
    { src: "/events/life/haldi-trees-l.webp", area: area("l"), amp: pct(10, W), dur: 4.6 },
    { src: "/events/life/haldi-trees-r.webp", area: area("r"), amp: pct(10, W), dur: 5.2 },
  ], null, 1));
}

// ---------------- haldi: marigolds to shower from the trees ----------------
// Flowers and loose petals lying on the floor and floating in the pool, each [x, y, r] in px on
// the 738 × 1600 picture: whole flowers first (yellow, then the deep orange), then the petals.
// They are cut from the lossless original by colour (a marigold is red and green with next to no
// blue; the stone, the water and the shadows all have blue), each centred in a square cell of a
// strip, side by side, at twice the size.
const MARIGOLDS = {
  src: path.join(__dirname, "../assets-source/cards-with-names/Haldi-couple.png"),
  flowers: [[45, 1414, 19], [104, 1525, 16], [137, 1544, 15], [182, 1385, 19], [76, 1432, 12]],
  petals: [[213, 1515, 10], [195, 1564, 11], [175, 1497, 10], [156, 1417, 9]],
  cell: 48, scale: 2,
};
async function marigolds() {
  const { src, flowers, petals, cell, scale } = MARIGOLDS;
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const all = [...flowers, ...petals], N = all.length;
  const strip = Buffer.alloc(cell * N * cell * 4);
  for (const [n, [cx, cy, r]] of all.entries()) {
    const h = cell / 2;
    const A = new Float32Array(cell * cell), C = new Float32Array(cell * cell * 3);
    for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
      const sx = cx - h + x, sy = cy - h + y, i = (sy * W + sx) * 3, k = y * cell + x;
      // warm (red over blue) is the flower; nothing past its own circle (not its neighbours)
      A[k] = ss(70, 140, data[i] - data[i + 2]) * ss(r + 4, r - 1, Math.hypot(x + 0.5 - h, y + 0.5 - h));
      C[k * 3] = data[i]; C[k * 3 + 1] = data[i + 1]; C[k * 3 + 2] = data[i + 2];
    }
    for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
      const k = y * cell + x, d = (y * cell * N + n * cell + x) * 4;
      let [rr, g, b] = [C[k * 3], C[k * 3 + 1], C[k * 3 + 2]];
      // a part-clear edge pixel holds some of the stone or water behind: it takes the colour of
      // the flower next to it instead, so no pale or blue rim shows once it is off the painting
      if (A[k] > 0 && A[k] < 0.9) {
        let s = [0, 0, 0], m = 0;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const xx = x + dx, yy = y + dy, kk = yy * cell + xx;
          if (xx < 0 || yy < 0 || xx >= cell || yy >= cell || A[kk] < 0.9) continue;
          s[0] += C[kk * 3]; s[1] += C[kk * 3 + 1]; s[2] += C[kk * 3 + 2]; m++;
        }
        if (m) [rr, g, b] = [s[0] / m, s[1] / m, s[2] / m];
      }
      strip[d] = Math.round(rr); strip[d + 1] = Math.round(g); strip[d + 2] = Math.round(b);
      strip[d + 3] = Math.round(A[k] * 255);
    }
  }
  await sharp(strip, { raw: { width: cell * N, height: cell, channels: 4 } })
    .resize(cell * N * scale, cell * scale, { kernel: "lanczos3" })
    .webp({ quality: 90, alphaQuality: 95, effort: 6 }).toFile(path.join(OUT, "haldi-marigolds.webp"));
  console.log("haldi marigolds", JSON.stringify({
    src: "/events/life/haldi-marigolds.webp", flowers: flowers.length, petals: petals.length, size: pct(cell, W),
  }));
}

// ---------------- cocktail: the stage smoke ----------------
// Three wisps of low smoke, one under another (cocktail-smoke.webp): soft white, thick at the
// foot and torn into wisps at the top by warped noise, clear at every edge
async function smoke() {
  const W = 480, H = 180, N = 3;
  const hash = (x, y, s) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const noise = (x, y, s) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y, s) => { let t = 0, amp = 0.5; for (let o = 0; o < 5; o++, amp /= 2) t += amp * noise(x * 2 ** o, y * 2 ** o, s + o * 7); return t / 0.97; };
  const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const out = Buffer.alloc(W * H * N * 4);
  for (let k = 0; k < N; k++) {
    const s = 101 + k * 53;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      // (lengthwise wisps: the noise is stretched across)
      const px = (x / W) * 3.2, py = (y / W) * 7;
      const n = fbm(px + 1.4 * fbm(px, py, s), py + 1.4 * fbm(px + 9, py, s + 1), s + 2);
      // the puff: a long low drift, its outline torn by slower noise (so it is no oval), thin
      // haze through it and thicker curls where the noise runs high
      const dx = (x / W - 0.5) / 0.5, dy = (y / H - 0.62) / 0.38;
      const r = Math.hypot(dx, dy) + (fbm(px * 0.8, py * 0.8, s + 3) - 0.5) * 0.9;
      const body = ss(0.95, 0.25, r);
      const a = body * (0.3 + 0.7 * ss(0.32, 0.72, n));
      const i = ((k * H + y) * W + x) * 4;
      out[i] = 246; out[i + 1] = 246; out[i + 2] = 252; out[i + 3] = Math.round(Math.min(1, a) * 255);
    }
  }
  await webp(out, W, H * N, "cocktail-smoke.webp", 80);
  console.log("cocktail-smoke.webp", W, "x", H * N, "(", N, "wisps )");
}

// ---------------- the painted stars ----------------
// box: where to look, px [x0, y0, x1, y1]; avoid: what is not sky, % [x0, y0, x1, y1]
async function stars(file, box, avoid, max) {
  const { data, W, H } = await load(file);
  const lum = (x, y) => { const i = (y * W + x) * 3; return 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]; };
  const [bx0, by0, bx1, by1] = box;
  const found = [];
  for (let y = by0; y < by1; y++) for (let x = bx0; x < bx1; x++) {
    const xp = (x / W) * 100, yp = (y / H) * 100;
    if (avoid.some(([a, b, c, d]) => xp >= a && xp <= c && yp >= b && yp <= d)) continue;
    const v = lum(x, y);
    if (v < 140) continue;
    let peak = true, ring = 0, rn = 0;
    for (let dy = -7; dy <= 7 && peak; dy++) for (let dx = -7; dx <= 7; dx++) {
      const u = lum(x + dx, y + dy);
      if ((Math.abs(dx) <= 2 && Math.abs(dy) <= 2) && u > v) { peak = false; break; }
      if (Math.abs(dx) >= 5 || Math.abs(dy) >= 5) { ring += u; rn++; }
    }
    if (!peak || ring / rn > 70 || v - ring / rn < 70) continue; // a bright point on dark sky
    found.push([x, y, v]);
  }
  // the brightest first, none closer than 40 px to another
  found.sort((a, b) => b[2] - a[2]);
  const picked = [];
  for (const f of found) {
    if (picked.length >= max) break;
    if (picked.every((p) => (p[0] - f[0]) ** 2 + (p[1] - f[1]) ** 2 > 40 * 40)) picked.push(f);
  }
  picked.sort((a, b) => a[1] - b[1]);
  console.log(file, "stars", picked.length, "of", found.length, JSON.stringify(picked.map(([x, y, v]) => [pct(x, W), pct(y, H), v > 220 ? 2.6 : v > 180 ? 2.2 : 1.8])));
}

(async () => {
  const only = process.argv[3]; // (one part alone: mehendi, haldi, marigolds, smoke or stars)
  const run = (part) => !only || only === part;
  if (run("mehendi")) await mehendi();
  if (run("haldi")) await haldi();
  if (run("marigolds")) await marigolds();
  if (run("smoke")) await smoke();
  if (run("stars")) {
    // (not the chandeliers' crystals)
    await stars("cocktail.webp", [40, 280, 1040, 1700], [[0, 0, 23, 19], [77, 0, 100, 19]], 30);
    // (not the jasmine strings and their bells, the tree, the white flowers at the top)
    await stars("wedding.webp", [60, 120, 1060, 1280], [[0, 0, 15, 36], [0, 0, 37, 11], [58, 0, 100, 8]], 30);
  }
})();
