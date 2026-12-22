// The link-preview card (1200 × 630): the phone screenshot of the opened scroll in the middle, at
// its own size, over a soft background. Usage: node scripts/preview-card.cjs assets-source/preview/scroll-screenshot.png <outDir>
// (the cream version is public/preview-scroll.jpg)
const sharp = require("sharp");
const [, , SRC, OUT] = process.argv;
const W = 1200, H = 630;
(async () => {
  // the screenshot, without the dark sliver of the phone's edge on its left
  const meta = await sharp(SRC).metadata();
  const shot = await sharp(SRC).removeAlpha().extract({ left: 5, top: 0, width: meta.width - 5, height: meta.height }).resize({ height: H }).png().toBuffer();
  const sw = (await sharp(shot).metadata()).width;
  const left = Math.round((W - sw) / 2);

  // a soft shadow round it, as big as the card
  const shadow = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect x="${left}" y="6" width="${sw}" height="${H}" fill="rgba(60,45,20,0.45)"/></svg>`)).blur(16).png().toBuffer();

  const variants = {
    // A: the screenshot itself, spread over the card and blurred, lightened
    blur: await sharp(shot).resize(W, H, { fit: "cover", position: "centre" }).blur(28).modulate({ brightness: 1.04, saturation: 0.8 })
      .composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="rgba(250,245,232,0.35)"/></svg>`) }])
      .png().toBuffer(),
    // B: the cream of the painted wall, a little darker towards the edges
    cream: await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><radialGradient id="g" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#f7f1e3"/><stop offset="1" stop-color="#e2d6bb"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`)).png().toBuffer(),
  };
  for (const [name, bg] of Object.entries(variants)) {
    await sharp(bg)
      .composite([{ input: shadow, left: 0, top: 0 }, { input: shot, left, top: 0 }])
      .jpeg({ quality: 86, mozjpeg: true })
      .toFile(`${OUT}/og-${name}.jpg`);
  }
  console.log("shot width", sw, "left", left);
})();
