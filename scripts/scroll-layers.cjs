// Split assets-source/scroll-v3/garden-scroll-full.png into layers for the hero scroll, so it can
// open from the middle (both rollers moving apart):
//   hs-garden.webp      the garden with the paper sheet and both rollers taken out, and what they
//                       hid filled in: the wall, the pillar behind the top roller's knob, the grass
//                       and railing behind the bottom roller
//   hs-paper.webp       the paper sheet (between the rollers), transparent around its torn edges
//   hs-roller-top.webp  the top roller with its knobs, transparent around them
//   hs-roller.webp      the bottom roller with its knobs
// Usage: node scripts/scroll-layers.cjs public/scroll [previewDir]
const sharp = require("sharp");
const SRC = require("path").join(__dirname, "../assets-source/scroll-v3/garden-scroll-full.png");
const [, , OUT, PREV] = process.argv;

const SHEET_TOP = 386, SHEET_BOT = 1966;  // paper rows: under the top roller … into the bottom roller
const TOP_BOX = [262, 392];               // top roller rows (body 269–384, knobs 294–370)
const ROLL_TOP = 1958, ROLL_BOT = 2078;   // bottom roller rows (body 1962–2074)
const BODY_L = 129, BODY_R = 951;         // the rollers' paper rolls, x
const BAND = 1925;                        // from here down the garden behind is grass and railing
const PILLAR_AXIS = 82;                   // the pillar on the left is symmetric about this column
const JOIN = 1170;                        // where the rollers meet while closed (for the previews)

(async () => {
  const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const at = (x, y) => (y * W + x) * 3;
  const px = (x, y) => { const i = at(x, y); return [data[i], data[i + 1], data[i + 2]]; };
  const lum = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
  const sat = ([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b);
  const paperish = (p) => lum(p) > 185 && sat(p) < 45;

  // ---- the paper's left/right edge on each row ----
  const L = new Int16Array(H), R = new Int16Array(H);
  for (let y = SHEET_TOP; y <= SHEET_BOT; y++) {
    let x = 185; while (x > 120 && (paperish(px(x - 1, y)) || paperish(px(x - 2, y)))) x--;
    L[y] = x;
    x = 895; while (x < 970 && (paperish(px(x + 1, y)) || paperish(px(x + 2, y)))) x++;
    R[y] = x;
  }
  // rows in the roller's shadow read badly: use the nearest good row; then smooth
  const okL = (y) => L[y] >= 140 && L[y] <= 172, okR = (y) => R[y] >= 915 && R[y] <= 955;
  const fix = (A, ok) => {
    for (let y = SHEET_TOP; y <= SHEET_BOT; y++) if (!ok(y)) {
      for (let d = 1; d < 200; d++) {
        if (y - d >= SHEET_TOP && ok(y - d)) { A[y] = A[y - d]; break; }
        if (y + d <= SHEET_BOT && ok(y + d)) { A[y] = A[y + d]; break; }
      }
    }
    const B = Int16Array.from(A);
    for (let y = SHEET_TOP; y <= SHEET_BOT; y++) {
      const w = []; for (let d = -5; d <= 5; d++) { const yy = Math.min(SHEET_BOT, Math.max(SHEET_TOP, y + d)); w.push(B[yy]); }
      w.sort((a, b) => a - b); A[y] = w[5];
    }
  };
  fix(L, okL); fix(R, okR);

  // ---- masks (0–1) ----
  const sheetA = new Float32Array(W * H), rollA = new Float32Array(W * H), topA = new Float32Array(W * H);
  for (let y = SHEET_TOP; y <= SHEET_BOT; y++)
    for (let x = L[y] - 1; x <= R[y] + 1; x++) {
      const e = Math.min(x - (L[y] - 1), (R[y] + 1) - x); // 1px soft edge
      sheetA[y * W + x] = Math.min(1, e / 1.5 + 0.2);
    }
  // a roller: its paper roll (a band) and its two brass knobs (flood-filled by colour)
  const roller = (A, y0, y1, ky0, ky1, kcy, brass, green = 2) => {
    for (let y = y0; y <= y1; y++) for (let x = BODY_L; x <= BODY_R; x++) {
      const ey = Math.min(y - y0 + 1, y1 + 1 - y), ex = Math.min(x - BODY_L + 1, BODY_R + 1 - x);
      const p = px(x, y);
      if (p[1] > p[0] + green || sat(p) >= 60) continue; // grass or leaves showing past the roll's ends
      A[y * W + x] = Math.min(1, Math.min(ey, ex) / 1.5);
    }
    if (!brass) return;
    const knob = (cx, x0, x1) => {
      const seen = new Uint8Array(W * H), st = [[cx, kcy]];
      while (st.length) {
        const [x, y] = st.pop(); const k = y * W + x;
        if (x < x0 || x > x1 || y < ky0 || y > ky1 || seen[k]) continue;
        seen[k] = 1; if (!brass(px(x, y))) continue;
        A[k] = 1; st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
    };
    knob(80, 44, BODY_L + 4); knob(1000, BODY_R - 4, 1036);
    // close small holes in the knobs (highlights) row by row
    for (const [x0, x1] of [[44, BODY_L + 4], [BODY_R - 4, 1036]])
      for (let y = ky0; y <= ky1; y++) {
        let a = -1, b = -1;
        for (let x = x0; x <= x1; x++) if (A[y * W + x] > .5) { if (a < 0) a = x; b = x; }
        if (a >= 0) for (let x = a; x <= b; x++) A[y * W + x] = 1;
      }
  };
  roller(rollA, 1962, 2074, 1976, 2056, 2015, (p) => lum(p) < 205 && p[0] >= p[1] - 2 && p[0] - p[2] > 22);
  // the top roller's knobs lie on the pillar's browns and the wall's shadow, too like brass to part
  // by colour: they are traced by shape instead, a ball (an ellipse) and a flared neck, measured
  // on the left knob; the right one is its mirror image
  roller(topA, 269, 384, 0, 0, 0, null, 10);
  // the roll's left end lies on the pillar: only its white paper is the roll's
  for (let y = 269; y <= 384; y++) for (let x = BODY_L; x < 144; x++) { const p = px(x, y); if (lum(p) < 195 || sat(p) >= 32) topA[y * W + x] = 0; }
  // g widens the shape by g pixels all round
  const inKnob = (x, y, g = 0) => {
    const mx = x < 540 ? x : 1077 - x;
    if (((mx - 79) / (33 + g)) ** 2 + ((y - 331) / (37 + g)) ** 2 <= 1) return true;
    if (mx < 98 - g || mx > 134 + g) return false;
    const top = mx <= 126 ? 309 - (mx - 100) * 4 / 26 : 305 - (mx - 126) * 7 / 8;
    const bot = mx <= 126 ? 354 + (mx - 100) * 3 / 26 : 357 + (mx - 126) * 9 / 8;
    return y >= top - g && y <= bot + g;
  };
  const knobFill = new Uint8Array(W * H); // where the plate is redrawn: the knobs, with their dark rims
  for (let y = 286; y <= 376; y++) for (const [x0, x1] of [[38, 140], [937, 1040]]) for (let x = x0; x <= x1; x++) {
    let n = 0; // coverage, from 4 × 4 points in the pixel: smooth edges
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (inKnob(x - 0.375 + i * 0.25, y - 0.375 + j * 0.25, 1)) n++;
    const k = y * W + x;
    topA[k] = Math.max(topA[k], n / 16);
    if (inKnob(x, y, 2.5)) knobFill[k] = 1;
  }
  const inBody = (x, y, y0, y1) => y >= y0 && y <= y1 && x >= BODY_L && x <= BODY_R;
  const inRoll = (x, y) => inBody(x, y, 1961, 2075);
  // the top roller's whole footprint on the plate: body (2px more each way) and knobs
  const underTop = (x, y) => topA[y * W + x] > 0 || knobFill[y * W + x] === 1 || (y >= 266 && y <= 387 && x >= 126 && x <= 953);

  // ---- the plate ----
  const plate = Buffer.from(data);
  const pp = (x, y) => { const i = at(x, y); return [plate[i], plate[i + 1], plate[i + 2]]; };
  const put = (x, y, v, a = 1) => { const i = at(x, y); for (let c = 0; c < 3; c++) plate[i + c] = Math.round(plate[i + c] * (1 - a) + v[c] * a); };
  let seed = 7; const noise = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed / 0x7fffffff - .5) * 5; };
  const C = [245, 239, 225];

  // the wall right of the scroll, in the top roller's shadow (and behind its right knob): eased
  // to run evenly from the wall above the roller to the wall under its shadow
  // (all of it: the paper's part is painted over again below)
  // to where the shadow has gone (row 570)
  for (let x = 940; x < W; x++) {
    const a = px(x, 258), b = px(Math.max(x, R[570] + 6), 570); // (wall, not paper)
    for (let y = 262; y < 570; y++) {
      const t = (y - 258) / (570 - 258), n = noise();
      put(x, y, [0, 1, 2].map((c) => a[c] + (b[c] - a[c]) * t + n));
    }
  }

  // the wall's shade right of the paper (from the eased plate), smoothed down the rows; below the
  // tree's top, plain
  const wallRef = (y) => {
    const v = []; for (let x = R[y] + 30; x < R[y] + 70 && x < W; x++) { const p = pp(x, y); if (lum(p) > 170 && sat(p) < 45) v.push(p); }
    if (v.length < 12) return null;
    return [0, 1, 2].map((c) => v.reduce((s, p) => s + p[c], 0) / v.length);
  };
  const refs = [];
  for (let y = 0; y < H; y++) refs[y] = y >= SHEET_TOP && y < 740 ? wallRef(y) : null;
  const refAt = (y0) => {
    const y = Math.max(y0, 595); // (above, the top roller's shadow: the paper's top is wall as lit as below it)
    let s = [0, 0, 0], n = 0;
    for (let d = -25; d <= 25; d++) { const r = refs[y + d]; if (r) { s = s.map((v, c) => v + r[c]); n++; } }
    const fade = Math.max(0, Math.min(1, (y - 700) / 80)); // ease to plain C under the tree
    const r = n ? s.map((v) => v / n) : C;
    return r.map((v, c) => v + (C[c] - v) * fade);
  };
  const hillTop = (x) => 1938 + (x - 130) * (18 / 820); // the grass's top line behind the paper
  const grassAt = (x, y) => { // grass from the clean strip right of the roller, by depth below its top
    const yy = Math.min(2019, Math.round(1958 + (y - hillTop(x))));
    let s = [0, 0, 0]; for (let sx = 1034; sx <= 1046; sx++) { const p = px(sx, yy); s = s.map((v, c) => v + p[c]); }
    return s.map((v) => v / 13);
  };
  // behind the sheet and the bottom roller: the wall, then the grass
  for (let y = SHEET_TOP; y < 2020; y++) {
    const ref = refAt(y);
    const Ry = R[Math.min(y, SHEET_BOT)], xr = Ry + 30;
    for (let x = 40; x <= 1040; x++) {
      const k = y * W + x;
      const a0 = Math.max(sheetA[k - 3], sheetA[k - 2], sheetA[k - 1], sheetA[k], sheetA[k + 1], sheetA[k + 2], sheetA[k + 3]) > 0 ? 1 : Math.max(rollA[k], inRoll(x, y) ? 1 : 0);
      const p = px(x, y);
      const nearRight = y < BAND && x > Ry && x <= xr && lum(p) > 105 && sat(p) < 55 && p[0] >= p[1];
      if (!a0 && !nearRight) continue;
      const t = Math.max(0, Math.min(1, (x - 540) / (xr - 540)));
      const s = t * t * (3 - 2 * t);
      const n = noise();
      const wall = [0, 1, 2].map((c) => C[c] + (ref[c] - C[c]) * s + n);
      const g = Math.max(0, Math.min(1, (y - hillTop(x) + 1.5) / 3)); // grass from the hill's top line down
      const grass = g ? grassAt(x, y) : wall;
      put(x, y, [0, 1, 2].map((c) => wall[c] + (grass[c] + n * .6 - wall[c]) * g), a0 || 1);
    }
  }
  // the railing behind the bottom roller: run on from the clean strip right of it
  const mix = (a, b, t) => a + (b - a) * t;
  for (let y = 2014; y <= ROLL_BOT + 4; y++) {
    const period = 28, x0 = 1036;
    for (let x = 40; x <= 1040; x++) {
      const k = y * W + x;
      const a = Math.max(sheetA[k], rollA[k], inRoll(x, y) ? 1 : 0);
      if (!a) continue;
      const sx = x0 + (((x - x0) % period) + period) % period;
      const top = Math.max(0, Math.min(1, (y - 2014) / 6)); // feather into the grass above
      for (let c = 0; c < 3; c++) {
        const cur = plate[at(x, y) + c];
        plate[at(x, y) + c] = Math.round(mix(cur, mix(cur, data[at(sx, y) + c], top), a));
      }
    }
  }

  // behind the top roller's body: the wall, run evenly from above the roller to below it. Both ends
  // are read along a smoothed strip (the wall over the roller, leaves left out; the filled wall
  // under it), so the fill has no streaks
  const strip = (y0, y1, from, ok) => {
    const raw = [];
    for (let x = 0; x < W; x++) {
      let s = [0, 0, 0], n = 0;
      for (let y = y0; y <= y1; y++) { const p = from(x, y); if (ok(p)) { s = s.map((v, c) => v + p[c]); n++; } }
      raw[x] = n ? s.map((v) => v / n) : null;
    }
    // gaps (leaves) bridged from the nearest columns either side, then a running mean
    for (let x = 0; x < W; x++) if (!raw[x]) {
      let a = x - 1; while (a >= 0 && !raw[a]) a--;
      let b = x + 1; while (b < W && !raw[b]) b++;
      raw[x] = a < 0 ? raw[b] || C : b >= W ? raw[a] : raw[a].map((v, c) => v + (raw[b][c] - v) * (x - a) / (b - a));
    }
    return raw.map((_, x) => {
      let s = [0, 0, 0], n = 0;
      for (let d = -12; d <= 12; d++) { const r = raw[Math.min(W - 1, Math.max(0, x + d))]; s = s.map((v, c) => v + r[c]); n++; }
      return s.map((v) => v / n);
    });
  };
  const aboveTop = strip(252, 262, px, (p) => lum(p) > 200 && sat(p) < 40);
  for (let x = 0; x < 190; x++) aboveTop[x] = aboveTop[190]; // (over the pillar's capital: its cream is not the wall's)
  const belowTop = strip(396, 402, pp, () => true);
  for (let x = 138; x < 940; x++) { // (the pillar is drawn over its own part below)
    for (let y = TOP_BOX[0]; y <= 395; y++) {
      if (!underTop(x, y)) continue;
      const t = (y - TOP_BOX[0]) / (396 - TOP_BOX[0]), n = noise();
      put(x, y, [0, 1, 2].map((c) => aboveTop[x][c] + (belowTop[x][c] - aboveTop[x][c]) * t + n), 1);
    }
  }
  // behind its left knob and its roll's left end: the pillar, redrawn.
  //  - the acanthus collar (to row 329): its left lobe shows; the right one is that mirrored about
  //    the two cusps between them (x 60 and 114), its tip rounded off past the roll's end; the front
  //    lobe hangs between the cusps. Leaves above an olive outline, cream under it
  //  - the cream moulding (to row 354), run across from the part that shows
  //  - the chevron shaft, carried up from below, a pattern repeat at a time
  const CUSP_L = 60, CUSP_R = 114, CUSP_Y = 298, MOULD = 329, SHAFT = 354;
  const SIDE = [[0, 326], [26, 323], [34, 319], [40, 312], [44, 310], [52, 305], [60, 298]]; // left lobe's edge
  const sideEdge = (x) => {
    for (let i = 1; i < SIDE.length; i++) if (x <= SIDE[i][0]) {
      const [x0, y0] = SIDE[i - 1], [x1, y1] = SIDE[i];
      return y0 + (y1 - y0) * (Math.max(x0, x) - x0) / (x1 - x0);
    }
    return CUSP_Y;
  };
  const TIP0 = 150, TIP1 = 176; // the right lobe's tip
  const lobeEdge = (x) => {
    if (x <= CUSP_L) return sideEdge(x);
    if (x < CUSP_R) return CUSP_Y + 26 * Math.sin(Math.PI * (x - CUSP_L) / (CUSP_R - CUSP_L));
    if (x <= TIP0) return sideEdge(CUSP_L + CUSP_R - x);
    if (x >= TIP1) return 0;
    const e = sideEdge(CUSP_L + CUSP_R - TIP0), t = (x - TIP0) / (TIP1 - TIP0);
    return e - (e - 262) * t * t; // curling up to the capital's corner
  };
  const avg = (ps) => { let s = [0, 0, 0]; for (const p of ps) s = s.map((v, c) => v + p[c]); return ps.length ? s.map((v) => v / ps.length) : null; };
  const OUTLINE = [112, 96, 60];
  const creamAt = (y) => { // the cream under the lobes, on this row, where it shows
    const v = []; for (let x = 28; x <= 48; x++) if (y >= sideEdge(x) + 3 && !underTop(x, y)) v.push(px(x, y));
    return avg(v) || [238, 222, 190];
  };
  const leafOf = []; // a front-lobe column's leaf colour: from just above the knob, so its veins run on
  for (let x = 40; x < 176; x++) {
    let t = 262; while (t < 330 && !underTop(x, t)) t++;
    const v = []; for (let y = Math.max(262, t - 12); y <= t - 2; y++) v.push(px(x, y));
    leafOf[x] = avg(v) || [184, 185, 152];
  }
  const mouldAt = (y) => avg(Array.from({ length: 9 }, (_, i) => px(30 + i, y)));
  const pillar = (x, y) => {
    if (y >= SHAFT) {
      if (x >= 142) return null;
      // (near its top the chevrons repeat every 32 rows, 35 on the right flute; read from the plate,
      // where the paper beside the pillar is wall already)
      // behind the roll's end, the right flute's other half mirrored (it is symmetric about x 124)
      const P = x < 105 ? 32 : 35, xs = x >= 126 ? 248 - x : x;
      let yy = y; while (underTop(xs, yy)) yy += P;
      return pp(xs, yy);
    }
    if (y >= MOULD) return x >= 146 ? null : x >= 136 ? px(2 * PILLAR_AXIS - x, y) : mouldAt(y);
    // the collar: the right lobe from its mirror image where that shows
    const xs = CUSP_L + CUSP_R - x;
    const d = y - lobeEdge(x);
    if (x >= 146 && d > 2) return null; // past the pillar: the wall
    if (x >= CUSP_R && x <= TIP0 && xs >= 0 && !underTop(xs, y)) return px(xs, y);
    const leaf = x >= CUSP_R && xs >= 0 ? px(xs, Math.min(y, Math.round(sideEdge(xs)) - 3)) : leafOf[x];
    const under = x >= 146 ? null : creamAt(y);
    const mixc = (a, b, t) => a.map((v, c) => v + (b[c] - v) * t);
    if (d < -1.5) return leaf;
    if (d < -0.5) return mixc(leaf, OUTLINE, d + 1.5);
    if (d < 1) return OUTLINE;
    if (d < 2) return under ? mixc(OUTLINE, under, d - 1) : mixc(OUTLINE, pp(x, y), d - 1);
    return under;
  };
  for (let y = TOP_BOX[0]; y <= TOP_BOX[1]; y++) for (let x = 38; x < 176; x++) {
    if (!underTop(x, y)) continue;
    const v = pillar(x, y);
    if (v) put(x, y, v);
  }

  // last, the seams where the fills meet each other and the wall right of the paper: a wide soft
  // blur over the plain wall there, from the top roller down to the tree (wall pixels only, so the
  // leaves keep their edges)
  {
    const Y0 = 262, Y1 = 740, X0 = 900, RAD = 16;
    const plain = (p) => lum(p) > 170 && sat(p) < 45;
    const w = W - X0, h = Y1 - Y0;
    const src = new Float32Array(w * h * 3), ok = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = pp(X0 + x, Y0 + y), k = y * w + x;
      const Ry = R[Math.max(SHEET_TOP, Math.min(SHEET_BOT, Y0 + y))];
      ok[k] = plain(p) && X0 + x >= Math.min(925, Ry - 10) ? 1 : 0;
      src[k * 3] = p[0]; src[k * 3 + 1] = p[1]; src[k * 3 + 2] = p[2];
    }
    const pass = (from, horiz) => {
      const out = new Float32Array(from.length);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const k = y * w + x;
        if (!ok[k]) { out.set(from.subarray(k * 3, k * 3 + 3), k * 3); continue; }
        let s0 = 0, s1 = 0, s2 = 0, n = 0;
        for (let d = -RAD; d <= RAD; d++) {
          const xx = horiz ? x + d : x, yy = horiz ? y : y + d;
          if (xx < 0 || xx >= w || yy < 0 || yy >= h) continue;
          const kk = yy * w + xx; if (!ok[kk]) continue;
          s0 += from[kk * 3]; s1 += from[kk * 3 + 1]; s2 += from[kk * 3 + 2]; n++;
        }
        out[k * 3] = s0 / n; out[k * 3 + 1] = s1 / n; out[k * 3 + 2] = s2 / n;
      }
      return out;
    };
    const done = pass(pass(src, true), false);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x; if (!ok[k]) continue;
      const fade = Math.min(1, y / 8, (h - 1 - y) / 24); // (eased in at both ends)
      const n = noise() * 0.6;
      put(X0 + x, Y0 + y, [done[k * 3] + n, done[k * 3 + 1] + n, done[k * 3 + 2] + n], fade);
    }
  }

  // ---- write ----
  const rgba = (A, x0, y0, w, h) => {
    const b = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const s = at(x0 + x, y0 + y), d = (y * w + x) * 4;
      b[d] = data[s]; b[d + 1] = data[s + 1]; b[d + 2] = data[s + 2];
      b[d + 3] = Math.round(255 * A[(y0 + y) * W + x0 + x]);
    }
    return sharp(b, { raw: { width: w, height: h, channels: 4 } });
  };
  const sheetBox = [120, SHEET_TOP, 845, SHEET_BOT - SHEET_TOP + 1];
  const rollBox = [40, ROLL_TOP, 1000, ROLL_BOT - ROLL_TOP + 1];
  const topBox = [40, TOP_BOX[0], 1000, TOP_BOX[1] - TOP_BOX[0] + 1];
  await sharp(plate, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 80, effort: 6 }).toFile(OUT + "/hs-garden.webp"); // (a new name when it was redrawn without the top roller: caches kept the old one)
  await rgba(sheetA, ...sheetBox).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(OUT + "/hs-paper.webp");
  await rgba(rollA, ...rollBox).webp({ quality: 85, alphaQuality: 95, effort: 6 }).toFile(OUT + "/hs-roller.webp");
  await rgba(topA, ...topBox).webp({ quality: 85, alphaQuality: 95, effort: 6 }).toFile(OUT + "/hs-roller-top.webp");
  console.log("sheet box", sheetBox, "bottom roller box", rollBox, "top roller box", topBox);

  if (PREV) {
    // closed (the rollers together at JOIN), half-open and open
    const sheetPng = await rgba(sheetA, ...sheetBox).png().toBuffer();
    const topPng = await rgba(topA, ...topBox).png().toBuffer();
    const botPng = await rgba(rollA, ...rollBox).png().toBuffer();
    for (const [name, roll] of [["closed", 0], ["half", 0.5], ["open", 1]]) {
      const dt = Math.round((JOIN - 385) * (1 - roll)), db = Math.round(-(1962 - JOIN) * (1 - roll));
      const from = Math.max(0, 385 + dt - SHEET_TOP), to = Math.min(sheetBox[3], 1962 + db - SHEET_TOP + 4);
      const layers = [];
      if (to - from > 1) layers.push({ input: await sharp(sheetPng).extract({ left: 0, top: from, width: sheetBox[2], height: to - from }).toBuffer(), left: sheetBox[0], top: SHEET_TOP + from });
      layers.push({ input: topPng, left: topBox[0], top: topBox[1] + dt });
      layers.push({ input: botPng, left: rollBox[0], top: ROLL_TOP + db });
      await sharp(plate, { raw: { width: W, height: H, channels: 3 } }).composite(layers).png().toBuffer().then((b) => sharp(b).resize(540).toFile(PREV + "/prev-" + name + ".png"));
    }
    await sharp(plate, { raw: { width: W, height: H, channels: 3 } }).extract({ left: 0, top: 230, width: 1080, height: 280 }).png().toFile(PREV + "/prev-top.png");
    await sharp(plate, { raw: { width: W, height: H, channels: 3 } }).extract({ left: 0, top: 230, width: 220, height: 200 }).resize(660).png().toFile(PREV + "/prev-pillar.png");
    await sharp(plate, { raw: { width: W, height: H, channels: 3 } }).extract({ left: 860, top: 230, width: 220, height: 560 }).png().toFile(PREV + "/prev-right.png");
    await rgba(topA, ...topBox).flatten({ background: "#ff00ff" }).png().toFile(PREV + "/prev-roller-top.png");
  }
})();
