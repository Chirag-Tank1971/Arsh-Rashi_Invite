// Split assets-source/scroll-v3/garden-scroll-full.png into layers for the hero scroll:
//   hs-plate.webp   the garden with the paper sheet and the bottom roller taken out (wall, grass
//                   and railing filled in behind them); the top roller stays in it
//   hs-paper.webp   the paper sheet (between the rollers), transparent around its torn edges
//   hs-roller.webp  the bottom roller with its knobs, transparent around them
// Usage: node scripts/scroll-layers.cjs public/scroll [previewDir]
const sharp = require("sharp");
const SRC = require("path").join(__dirname, "../assets-source/scroll-v3/garden-scroll-full.png");
const [, , OUT, PREV] = process.argv;

const SHEET_TOP = 386, SHEET_BOT = 1966; // paper rows: under the top roller … into the bottom roller
const ROLL_TOP = 1958, ROLL_BOT = 2078;  // bottom roller rows (body 1962–2074)
const BODY_L = 129, BODY_R = 951;        // its paper roll, x
const BAND = 1925;                       // from here down the garden behind is grass and railing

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
  const sheetA = new Float32Array(W * H), rollA = new Float32Array(W * H);
  for (let y = SHEET_TOP; y <= SHEET_BOT; y++)
    for (let x = L[y] - 1; x <= R[y] + 1; x++) {
      const e = Math.min(x - (L[y] - 1), (R[y] + 1) - x); // 1px soft edge
      sheetA[y * W + x] = Math.min(1, e / 1.5 + 0.2);
    }
  // the bottom roller: its paper roll (a band) and the two brass knobs (flood-filled by colour)
  for (let y = 1962; y <= 2074; y++) for (let x = BODY_L; x <= BODY_R; x++) {
    const ey = Math.min(y - 1961, 2075 - y), ex = Math.min(x - BODY_L + 1, BODY_R + 1 - x);
    const p = px(x, y);
    if (p[1] > p[0] + 2 || sat(p) >= 60) continue; // grass showing past the roll's ends
    rollA[y * W + x] = Math.min(1, Math.min(ey, ex) / 1.5);
  }
  const brass = (p) => lum(p) < 205 && p[0] >= p[1] - 2 && p[0] - p[2] > 22;
  const knob = (cx, cy, x0, x1) => {
    const seen = new Uint8Array(W * H), st = [[cx, cy]];
    while (st.length) {
      const [x, y] = st.pop(); const k = y * W + x;
      if (x < x0 || x > x1 || y < 1976 || y > 2056 || seen[k]) continue;
      seen[k] = 1; if (!brass(px(x, y))) continue;
      rollA[k] = 1; st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
  };
  knob(80, 2015, 44, BODY_L + 4); knob(1000, 2015, BODY_R - 4, 1036);
  // close small holes in the knobs (highlights) row by row
  for (const [x0, x1] of [[44, BODY_L + 4], [BODY_R - 4, 1036]])
    for (let y = 1976; y <= 2056; y++) {
      let a = -1, b = -1;
      for (let x = x0; x <= x1; x++) if (rollA[y * W + x] > .5) { if (a < 0) a = x; b = x; }
      if (a >= 0) for (let x = a; x <= b; x++) rollA[y * W + x] = 1;
    }

  // ---- the plate: fill what the sheet and the roller covered ----
  const plate = Buffer.from(data);
  let seed = 7; const noise = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed / 0x7fffffff - .5) * 5; };
  const C = [245, 239, 225];
  const wallRef = (y) => { // the wall's shade just right of the paper on this row, if it shows
    const v = []; for (let x = R[y] + 30; x < R[y] + 70 && x < W; x++) { const p = px(x, y); if (lum(p) > 170 && sat(p) < 45) v.push(p); }
    if (v.length < 12) return null;
    return [0, 1, 2].map((c) => v.reduce((s, p) => s + p[c], 0) / v.length);
  };
  // the wall's shade right of the paper, smoothed down the rows; below the tree's top, plain
  const refs = [];
  for (let y = 0; y < H; y++) refs[y] = y >= SHEET_TOP && y < 740 ? wallRef(y) : null;
  const refAt = (y) => {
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
  const inRoll = (x, y) => y >= 1961 && y <= 2075 && x >= BODY_L && x <= BODY_R;
  for (let y = SHEET_TOP; y < 2020; y++) {
    const ref = refAt(y);
    const shade = 1 - 0.22 * Math.exp(-(y - SHEET_TOP) / 28); // the top roller's shadow on the wall
    const Ry = R[Math.min(y, SHEET_BOT)], xr = Ry + 30;
    for (let x = 40; x <= 1040; x++) {
      const k = y * W + x;
      const a0 = Math.max(sheetA[k - 3], sheetA[k - 2], sheetA[k - 1], sheetA[k], sheetA[k + 1], sheetA[k + 2], sheetA[k + 3]) > 0 ? 1 : Math.max(rollA[k], inRoll(x, y) ? 1 : 0);
      const p = px(x, y);
      const nearRight = y < BAND && x > Ry && x <= xr && lum(p) > 105 && sat(p) < 55 && p[0] >= p[1];
      if (!a0 && !nearRight) continue;
      const a = a0 || 1;
      const t = Math.max(0, Math.min(1, (x - 540) / (xr - 540)));
      const s = t * t * (3 - 2 * t);
      const n = noise();
      const wall = [0, 1, 2].map((c) => (C[c] + (ref[c] - C[c]) * s) * shade + n);
      // grass from the hill's top line down, with a soft edge
      const g = Math.max(0, Math.min(1, (y - hillTop(x) + 1.5) / 3));
      const grass = g ? grassAt(x, y) : wall;
      for (let c = 0; c < 3; c++) {
        const v = wall[c] + (grass[c] + n * .6 - wall[c]) * g;
        plate[at(x, y) + c] = Math.round(plate[at(x, y) + c] * (1 - a) + v * a);
      }
    }
  }
  // the railing behind the roller: run on from the clean strip right of it (its baluster spacing)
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
        const v = data[at(sx, y) + c];
        const cur = plate[at(x, y) + c];
        plate[at(x, y) + c] = Math.round(mix(cur, mix(cur, v, top), a));
      }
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
  await sharp(plate, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 80, effort: 6 }).toFile(OUT + "/hs-plate.webp");
  await rgba(sheetA, ...sheetBox).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(OUT + "/hs-paper.webp");
  await rgba(rollA, ...rollBox).webp({ quality: 85, alphaQuality: 95, effort: 6 }).toFile(OUT + "/hs-roller.webp");
  console.log("sheet box", sheetBox, "roller box", rollBox);

  if (PREV) {
    // closed (roller right under the top roller) and half-open previews
    for (const [name, roll] of [["closed", 0], ["half", 0.5], ["open", 1]]) {
      const yb = Math.round(SHEET_TOP + (1962 - SHEET_TOP) * roll); // the roller's top
      const dy = yb - 1962;
      const sheetH = Math.max(1, yb - SHEET_TOP + 4);
      const layers = [];
      const sheetPng = await rgba(sheetA, ...sheetBox).png().toBuffer();
      layers.push({ input: await sharp(sheetPng).extract({ left: 0, top: 0, width: sheetBox[2], height: Math.min(sheetBox[3], sheetH) }).toBuffer(), left: sheetBox[0], top: SHEET_TOP });
      layers.push({ input: await rgba(rollA, ...rollBox).png().toBuffer(), left: rollBox[0], top: ROLL_TOP + dy });
      await sharp(plate, { raw: { width: W, height: H, channels: 3 } }).composite(layers).png().toBuffer().then((b) => sharp(b).resize(540).toFile(PREV + "/prev-" + name + ".png"));
    }
    await sharp(plate, { raw: { width: W, height: H, channels: 3 } }).extract({ left: 0, top: 1850, width: 1080, height: 300 }).png().toFile(PREV + "/prev-band.png");
    await rgba(rollA, ...rollBox).flatten({ background: "#ff00ff" }).png().toFile(PREV + "/prev-roller.png");
  }
})();
