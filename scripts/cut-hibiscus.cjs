// The date's scratch card, from assets-source/hibiscus.png (an olive hibiscus with gold veins, on
// white):
//   hibiscus.webp        the flower cut out of its white, trimmed: the cover that is scratched
//   hibiscus-under.webp  the same silhouette in ivory with a gold rim: what the date sits on, so
//                        nothing of it shows past the flower before it is scratched
// Usage: node scripts/cut-hibiscus.cjs public/reveal
const sharp = require("sharp");
const SRC = require("path").join(__dirname, "../assets-source/hibiscus.png");
const OUT = process.argv[2];
const WIDTH = 900; // the pictures' width (the card is at most 19rem: about 900 px on a 3× screen)

(async () => {
  const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const minC = (k) => Math.min(data[k * 3], data[k * 3 + 1], data[k * 3 + 2]);

  // the white: everything light that joins the picture's edge (the gold veins are inside)
  const bg = new Uint8Array(W * H), st = [];
  for (let x = 0; x < W; x++) st.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) st.push(y * W, y * W + W - 1);
  while (st.length) {
    const k = st.pop();
    if (bg[k] || minC(k) < 200) continue;
    bg[k] = 1;
    const x = k % W, y = (k - x) / W;
    if (x > 0) st.push(k - 1); if (x < W - 1) st.push(k + 1);
    if (y > 0) st.push(k - W); if (y < H - 1) st.push(k + W);
  }
  // alpha: 0 on the white, 1 inside; at the rim, how far from white toward the olive it is
  const OLIVE = 60; // the olive's lowest channel, about
  const alpha = new Float32Array(W * H), rgb = Buffer.alloc(W * H * 3);
  for (let k = 0; k < W * H; k++) {
    const x = k % W, y = (k - x) / W;
    let nearBg = bg[k] === 1;
    for (let dy = -2; dy <= 2 && !nearBg; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && xx < W && yy >= 0 && yy < H && bg[yy * W + xx]) { nearBg = true; break; }
    }
    const a = bg[k] ? 0 : nearBg ? Math.min(1, Math.max(0, (252 - minC(k)) / (252 - OLIVE))) : 1;
    alpha[k] = a;
    for (let c = 0; c < 3; c++) { // the colour without the white mixed in
      const v = data[k * 3 + c];
      rgb[k * 3 + c] = a > 0.02 ? Math.max(0, Math.min(255, Math.round((v - (1 - a) * 255) / a))) : 0;
    }
  }
  // trimmed to the flower, a few pixels' margin
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let k = 0; k < W * H; k++) if (alpha[k] > 0.05) {
    const x = k % W, y = (k - x) / W;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  x0 = Math.max(0, x0 - 3); y0 = Math.max(0, y0 - 3); x1 = Math.min(W - 1, x1 + 3); y1 = Math.min(H - 1, y1 + 3);
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const rgba = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = (y0 + y) * W + x0 + x, d = (y * w + x) * 4;
    rgba[d] = rgb[s * 3]; rgba[d + 1] = rgb[s * 3 + 1]; rgba[d + 2] = rgb[s * 3 + 2];
    rgba[d + 3] = Math.round(alpha[s] * 255);
  }
  const outH = Math.round(h * WIDTH / w);
  const cover = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).resize(WIDTH, outH).raw().toBuffer();
  await sharp(cover, { raw: { width: WIDTH, height: outH, channels: 4 } }).webp({ quality: 85, alphaQuality: 90, effort: 6 }).toFile(OUT + "/hibiscus.webp");

  // ---- the under side: ivory, warmer toward its edge, ringed in gold (as the date's oval was) ----
  const N = WIDTH * outH, A = new Float32Array(N);
  for (let k = 0; k < N; k++) A[k] = cover[k * 4 + 3] / 255;
  // how far in from the edge each pixel is (a chamfer distance, in pixels)
  const D = new Float32Array(N);
  for (let k = 0; k < N; k++) D[k] = A[k] > 0.5 ? 1e6 : 0;
  const pass = (k, j, c) => { if (D[j] + c < D[k]) D[k] = D[j] + c; };
  for (let y = 0; y < outH; y++) for (let x = 0; x < WIDTH; x++) {
    const k = y * WIDTH + x;
    if (x > 0) pass(k, k - 1, 1); if (y > 0) pass(k, k - WIDTH, 1);
    if (x > 0 && y > 0) pass(k, k - WIDTH - 1, 1.414); if (x < WIDTH - 1 && y > 0) pass(k, k - WIDTH + 1, 1.414);
  }
  for (let y = outH - 1; y >= 0; y--) for (let x = WIDTH - 1; x >= 0; x--) {
    const k = y * WIDTH + x;
    if (x < WIDTH - 1) pass(k, k + 1, 1); if (y < outH - 1) pass(k, k + WIDTH, 1);
    if (x < WIDTH - 1 && y < outH - 1) pass(k, k + WIDTH + 1, 1.414); if (x > 0 && y < outH - 1) pass(k, k + WIDTH - 1, 1.414);
  }
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const STOPS = [[0, hex("#fffaf0")], [0.42, hex("#fffaf0")], [0.78, hex("#f9eed6")], [1, hex("#f2e1bd")]];
  const GOLD = hex("#a8792a"), IVORY = hex("#fffaf0");
  const S = WIDTH / 300; // image pixels to one CSS pixel, about, on the card
  const mix = (a, b, t) => a.map((v, c) => v + (b[c] - v) * t);
  const band = (d, from, to) => Math.max(0, Math.min(1, d - from + 0.5, to - d + 0.5)); // 1 inside [from, to], soft ends
  const under = Buffer.alloc(N * 4);
  const cx = WIDTH * 0.5, cy = outH * 0.45, R = Math.hypot(WIDTH, outH) * 0.42;
  for (let y = 0; y < outH; y++) for (let x = 0; x < WIDTH; x++) {
    const k = y * WIDTH + x, d = D[k];
    const t = Math.min(1, Math.hypot(x - cx, y - cy) / R);
    let i = 1; while (i < STOPS.length - 1 && t > STOPS[i][0]) i++;
    const [ta, ca] = STOPS[i - 1], [tb, cb] = STOPS[i];
    let col = mix(ca, cb, tb > ta ? (t - ta) / (tb - ta) : 0);
    // the rings, from the edge in: gold 1.5px, ivory 3.5px, a soft gold 1px
    col = mix(col, IVORY, band(d, 1.5 * S, 5 * S));
    col = mix(col, GOLD, band(d, 5 * S, 6 * S) * 0.45);
    col = mix(col, GOLD, band(d, 0, 1.5 * S));
    under[k * 4] = col[0]; under[k * 4 + 1] = col[1]; under[k * 4 + 2] = col[2];
    under[k * 4 + 3] = cover[k * 4 + 3];
  }
  await sharp(under, { raw: { width: WIDTH, height: outH, channels: 4 } }).webp({ quality: 88, alphaQuality: 90, effort: 6 }).toFile(OUT + "/hibiscus-under.webp");
  console.log("flower", WIDTH, "x", outH, "(trimmed from", w, "x", h + ")");
})();
