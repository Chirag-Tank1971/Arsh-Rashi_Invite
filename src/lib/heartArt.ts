import { wash } from "./watercolor";

/**
 * The scratch heart, painted as watercolour in SVG (the same recipe as the palaces in Decor.tsx):
 * each wash is a heart- or blob-shaped fill run through a filter that roughens its edge
 * (turbulence + displacement), pools pigment along that edge (the wash minus a blur of itself),
 * blotches it and adds paper grain (see lib/watercolor.ts).
 *
 * "cover" is the kumkum heart that gets scratched away (drawn into the canvas), "sky" the
 * pale wash under it that carries the date. Both are 100×100 and fill the same heart.
 */

/** The heart outline in a 100×100 box */
export const HEART =
  "M50 93C22 73 3 55 3 33C3 16 15 5 29 5C39 5 46 11 50 20C54 11 61 5 71 5C85 5 97 16 97 33C97 55 78 73 50 93Z";

const COVER = `
<defs>
  ${wash("a", 3, 4, 1.6, 0.5)}${wash("b", 11, 12, 2, 0.35, 0.7, 0.03)}${wash("c", 19, 14, 2.2, 0.4, 0.8, 0.028)}${wash("e", 27, 2.5, 0, 0)}
  <clipPath id="h"><path d="${HEART}" transform="translate(50 49) scale(1.03) translate(-50 -49)"/></clipPath>
</defs>
<path d="${HEART}" fill="#b5304e" filter="url(#a)"/>
<g clip-path="url(#h)">
  <!-- light washes up in the lobes, pigment settling heavier towards the tip -->
  <ellipse cx="30" cy="27" rx="25" ry="19" fill="#ef8a9d" opacity=".4" filter="url(#b)"/>
  <ellipse cx="66" cy="24" rx="22" ry="16" fill="#e46e88" opacity=".3" filter="url(#c)"/>
  <ellipse cx="47" cy="44" rx="30" ry="14" fill="#cf4766" opacity=".3" filter="url(#b)"/>
  <ellipse cx="55" cy="72" rx="28" ry="18" fill="#7e1432" opacity=".42" filter="url(#c)"/>
  <ellipse cx="82" cy="46" rx="13" ry="20" fill="#8f1a3a" opacity=".3" filter="url(#c)"/>
  <ellipse cx="18" cy="44" rx="12" ry="14" fill="#9b2142" opacity=".22" filter="url(#b)"/>
  <ellipse cx="28" cy="22" rx="11" ry="6" fill="#fff1ec" opacity=".32" filter="url(#b)" transform="rotate(-28 28 22)"/>
</g>
<path d="${HEART}" fill="none" stroke="#d9a447" stroke-width="2" opacity=".9" filter="url(#e)"/>
<g fill="#ffe2a0">
  ${[[70, 24, 3], [24, 52, 2.3], [62, 60, 1.9], [80, 42, 1.5], [42, 34, 1.3]]
    .map(([x, y, r]) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z"/>`)
    .join("")}
</g>`;

const SKY = `
<defs>
  ${wash("a", 5, 4, 1, 0.15)}${wash("b", 13, 12, 1.8, 0.2, 0.8, 0.03)}${wash("c", 21, 14, 1.8, 0.2, 0.9, 0.028)}${wash("e", 29, 2.5, 0, 0)}
  <clipPath id="h"><path d="${HEART}" transform="translate(50 49) scale(1.03) translate(-50 -49)"/></clipPath>
</defs>
<path d="${HEART}" fill="#fcf4e7" filter="url(#a)"/>
<g clip-path="url(#h)">
  <!-- a dawn wash: sky blue and lilac in the lobes, peach and rose melting in below -->
  <ellipse cx="68" cy="25" rx="26" ry="18" fill="#9fc2ea" opacity=".58" filter="url(#b)"/>
  <ellipse cx="30" cy="24" rx="20" ry="14" fill="#c7b2e6" opacity=".45" filter="url(#c)"/>
  <ellipse cx="34" cy="60" rx="24" ry="16" fill="#f6bd94" opacity=".52" filter="url(#c)"/>
  <ellipse cx="64" cy="64" rx="22" ry="15" fill="#f2aebd" opacity=".44" filter="url(#b)"/>
  <ellipse cx="50" cy="44" rx="20" ry="11" fill="#fffaf1" opacity=".55" filter="url(#b)"/>
</g>
<path d="${HEART}" fill="none" stroke="#d9a447" stroke-width="1.6" opacity=".85" filter="url(#e)"/>`;
/** A data: URL of the painted heart, usable as an <img>, a CSS background or a canvas source */
export function heartArt(kind: "cover" | "sky") {
  // the cover is a touch larger, so the sky's ragged edge never peeks out from under it
  const body = kind === "cover" ? `<g transform="translate(50 49) scale(1.035) translate(-50 -49)">${COVER}</g>` : SKY;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="600" height="600">${body}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, " "))}`;
}
