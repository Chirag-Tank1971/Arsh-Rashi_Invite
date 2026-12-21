/**
 * The scratch heart, drawn in SVG and rendered to images by scripts/paint-art.mjs.
 *
 * "cover" is a gold-foil heart like a scratch card: polished foil (a banded metallic gradient)
 * domed by specular lighting, a fine engraved sunburst, two engraved inner borders and a
 * bevelled rim, with a brushed grain. "sky" is the ivory card under it that carries the date,
 * with a soft blush and a fine double gold border. Both are 100×100 and fill the same heart.
 */

/** The heart outline in a 100×100 box */
export const HEART =
  "M50 93C22 73 3 55 3 33C3 16 15 5 29 5C39 5 46 11 50 20C54 11 61 5 71 5C85 5 97 16 97 33C97 55 78 73 50 93Z";

/** The heart scaled about its middle, for inner borders */
const inset = (k: number) => `transform="translate(50 48) scale(${k}) translate(-50 -48)"`;

// the engraved sunburst: fine rays from the middle of the heart
const RAYS = Array.from({ length: 60 }, (_, i) => {
  const a = (i * 6 * Math.PI) / 180;
  return `M50 46L${(50 + Math.cos(a) * 70).toFixed(2)} ${(46 + Math.sin(a) * 70).toFixed(2)}`;
}).join("");

const COVER = `
<defs>
  <!-- polished foil: bands of light and shade across the heart -->
  <linearGradient id="foil" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f0d488"/>
    <stop offset=".16" stop-color="#b17b26"/>
    <stop offset=".34" stop-color="#f7dc95"/>
    <stop offset=".5" stop-color="#a8721f"/>
    <stop offset=".66" stop-color="#deb560"/>
    <stop offset=".84" stop-color="#7f5014"/>
    <stop offset="1" stop-color="#c0913f"/>
  </linearGradient>
  <!-- the dome's light and shade, laid over the foil -->
  <radialGradient id="lit" cx=".3" cy=".26" r=".55">
    <stop offset="0" stop-color="#fff0c0" stop-opacity=".75"/>
    <stop offset=".5" stop-color="#ffe2a0" stop-opacity=".14"/>
    <stop offset="1" stop-color="#fff3d0" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="shade" cx=".62" cy=".78" r=".6">
    <stop offset="0" stop-color="#4a2c05" stop-opacity="0"/>
    <stop offset=".55" stop-color="#4a2c05" stop-opacity=".12"/>
    <stop offset="1" stop-color="#3a2204" stop-opacity=".5"/>
  </radialGradient>
  <!-- a soft dome: the heart lit from the top left -->
  <filter id="dome" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="b"/>
    <feSpecularLighting in="b" surfaceScale="6" specularConstant=".85" specularExponent="16" lighting-color="#fff4d6" result="s">
      <feDistantLight azimuth="225" elevation="50"/>
    </feSpecularLighting>
    <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
    <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k2="1" k3=".6"/>
  </filter>
  <!-- brushed grain, finer than the eye can count -->
  <filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="1.4 .06" numOctaves="2" seed="7"/>
    <feColorMatrix values="0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .05  0 0 0 1.1 -.45"/>
    <feComposite in2="SourceAlpha" operator="in"/>
  </filter>
  <clipPath id="h"><path d="${HEART}"/></clipPath>
</defs>
<path d="${HEART}" fill="url(#foil)" filter="url(#dome)"/>
<g clip-path="url(#h)">
  <path d="${HEART}" fill="#000" filter="url(#grain)" opacity=".28"/>
  <!-- the sunburst, engraved: a dark cut with a lit edge beside it -->
  <path d="${RAYS}" stroke="#6b4510" stroke-width=".2" opacity=".22"/>
  <path d="${RAYS}" stroke="#fff6dc" stroke-width=".12" opacity=".22" transform="translate(.22 .22)"/>
  <path d="${HEART}" fill="url(#shade)"/>
  <path d="${HEART}" fill="url(#lit)"/>
</g>
<!-- two engraved inner borders -->
<g fill="none">
  <g transform="translate(.3 .3)"><path d="${HEART}" ${inset(0.86)} stroke="#fff3cf" stroke-width=".7" opacity=".7"/></g>
  <path d="${HEART}" ${inset(0.86)} stroke="#7d5517" stroke-width=".55" opacity=".75"/>
  <path d="${HEART}" ${inset(0.82)} stroke="#7d5517" stroke-width=".3" opacity=".55"/>
</g>
<!-- the bevelled rim: a dark outer edge, a bright inner one -->
<path d="${HEART}" fill="none" stroke="#6e4610" stroke-width="1.4"/>
<path d="${HEART}" ${inset(0.965)} fill="none" stroke="#fff0c4" stroke-width=".7" opacity=".8"/>`;

const SKY = `
<defs>
  <radialGradient id="paper" cx=".5" cy=".42" r=".62">
    <stop offset="0" stop-color="#fffbf3"/>
    <stop offset=".65" stop-color="#fbefdc"/>
    <stop offset="1" stop-color="#f1dcc0"/>
  </radialGradient>
  <radialGradient id="blush" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#f4b8c2" stop-opacity=".45"/>
    <stop offset="1" stop-color="#f4b8c2" stop-opacity="0"/>
  </radialGradient>
  <filter id="tooth" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="3"/>
    <feColorMatrix values="0 0 0 0 .55  0 0 0 0 .42  0 0 0 0 .28  0 0 0 .5 -.2"/>
    <feComposite in2="SourceAlpha" operator="in"/>
  </filter>
</defs>
<path d="${HEART}" fill="url(#paper)"/>
<ellipse cx="50" cy="52" rx="34" ry="26" fill="url(#blush)"/>
<path d="${HEART}" fill="#000" filter="url(#tooth)" opacity=".35"/>
<!-- a fine double gold border, like a printed card -->
<g fill="none" stroke="#c39a4a">
  <path d="${HEART}" ${inset(0.88)} stroke-width=".7"/>
  <path d="${HEART}" ${inset(0.84)} stroke-width=".3" opacity=".8"/>
</g>
<path d="${HEART}" fill="none" stroke="#b8893a" stroke-width="1.2"/>`;
/** A data: URL of the painted heart, usable as an <img>, a CSS background or a canvas source */
export function heartArt(kind: "cover" | "sky") {
  // the cover is a touch larger, so the sky's ragged edge never peeks out from under it
  const body = kind === "cover" ? `<g transform="translate(50 49) scale(1.035) translate(-50 -49)">${COVER}</g>` : SKY;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="600" height="600">${body}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, " "))}`;
}
