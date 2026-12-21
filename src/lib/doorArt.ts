import { ink, wash } from "./watercolor";

/**
 * One leaf of the palace doors, painted in watercolour (200×800, the right leaf mirrored):
 * a kumkum wash for the wood, a dark arched jaali window with warm light blooming through it,
 * a lower panel of gilt studs, brushed gold frames and a ring handle, and a rose sprig over
 * the arch like the ones on the invitation scroll. Returned as SVG markup.
 */
export function doorArt(side: "left" | "right") {
  const p = `d${side[0]}`; // id prefix: both leaves are on the page at once
  const s = side === "left" ? 0 : 40; // different noise per leaf, so the mirror isn't exact
  const gold = "#dcb36a";
  const arch = "M32 400 V170 Q32 78 106 64 Q180 78 180 170 V400Z";

  const lattice: string[] = [];
  for (let k = -400; k <= 400; k += 20) {
    lattice.push(`M${32 + k} 60 L${32 + k + 360} 420`, `M${180 - k} 60 L${180 - k - 360} 420`);
  }
  const studs: string[] = [];
  for (let i = 0; i < 24; i++) {
    const x = 56 + (i % 4) * 33, y = 478 + Math.floor(i / 4) * 47;
    studs.push(`<circle cx="${x}" cy="${y}" r="5.2"/>`);
  }
  // a little painted rose: petals as overlapping washes, a darker heart, two leaves
  const rose = (x: number, y: number, r: number) => `
    <ellipse cx="${x - r * 0.9}" cy="${y + r * 0.5}" rx="${r * 1.1}" ry="${r * 0.45}" fill="#8aa173" opacity=".8" filter="url(#${p}l)" transform="rotate(-25 ${x} ${y})"/>
    <ellipse cx="${x + r * 0.95}" cy="${y + r * 0.45}" rx="${r * 1.1}" ry="${r * 0.42}" fill="#7f9768" opacity=".8" filter="url(#${p}l)" transform="rotate(22 ${x} ${y})"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="#efb3b6" filter="url(#${p}r)"/>
    <circle cx="${x - r * 0.25}" cy="${y - r * 0.15}" r="${r * 0.6}" fill="#e08e98" opacity=".85" filter="url(#${p}r)"/>
    <circle cx="${x}" cy="${y - r * 0.1}" r="${r * 0.3}" fill="#b85466" opacity=".8" filter="url(#${p}r)"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs>
  ${wash(`${p}w`, 2 + s, 4, 1.2, 0.55, 0, 0.02)}
  ${wash(`${p}b`, 9 + s, 22, 1.8, 0.35, 1.2, 0.018)}
  ${wash(`${p}j`, 15 + s, 4, 2, 0.4)}
  ${wash(`${p}g`, 21 + s, 10, 0, 0.15, 0, 0.02)}
  <radialGradient id="${p}h" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#ffc77a" stop-opacity=".75"/><stop offset=".45" stop-color="#e48a48" stop-opacity=".45"/><stop offset="1" stop-color="#a1442c" stop-opacity="0"/></radialGradient>
  ${wash(`${p}r`, 27 + s, 3, 2.2, 0.4, 0.4, 0.12)}
  ${wash(`${p}l`, 33 + s, 3, 2, 0.3, 0.3, 0.1)}
  ${ink(`${p}i`, 5 + s)}
  ${ink(`${p}k`, 11 + s, 1.1, 0.12)}
  <clipPath id="${p}c"><path d="${arch}"/></clipPath>
</defs>
<g${side === "right" ? ' transform="translate(200 0) scale(-1 1)"' : ""}>
  <rect x="-20" y="-20" width="240" height="840" fill="#6b1528" filter="url(#${p}w)"/>
  <!-- the wood: lighter washes where light falls, pigment settling darker towards the hinge and floor -->
  <ellipse cx="120" cy="250" rx="80" ry="230" fill="#93263f" opacity=".42" filter="url(#${p}b)"/>
  <ellipse cx="70" cy="600" rx="90" ry="170" fill="#86203a" opacity=".35" filter="url(#${p}b)"/>
  <ellipse cx="10" cy="400" rx="40" ry="420" fill="#3d0815" opacity=".45" filter="url(#${p}b)"/>
  <ellipse cx="110" cy="790" rx="120" ry="60" fill="#3a0713" opacity=".45" filter="url(#${p}b)"/>
  <!-- the jaali window: dark, with lamplight glowing through from the palace inside -->
  <path d="${arch}" fill="#2a0610" filter="url(#${p}j)"/>
  <g clip-path="url(#${p}c)">
    <ellipse cx="160" cy="330" rx="120" ry="170" fill="url(#${p}h)" filter="url(#${p}g)"/>
    <path d="${lattice.join(" ")}" fill="none" stroke="${gold}" stroke-width="1.1" opacity=".75" filter="url(#${p}k)"/>
  </g>
  <path d="${arch}" fill="none" stroke="${gold}" stroke-width="2.6" filter="url(#${p}i)"/>
  <!-- brushed gilt frames, panel and studs -->
  <rect x="10" y="10" width="180" height="780" fill="none" stroke="${gold}" stroke-width="3" filter="url(#${p}i)"/>
  <rect x="18" y="18" width="164" height="764" fill="none" stroke="${gold}" stroke-width="1" opacity=".55" filter="url(#${p}k)"/>
  <rect x="32" y="440" width="148" height="310" rx="3" fill="none" stroke="${gold}" stroke-width="2.6" filter="url(#${p}i)"/>
  <rect x="40" y="448" width="132" height="294" rx="2" fill="none" stroke="${gold}" stroke-width=".8" opacity=".45" filter="url(#${p}k)"/>
  <g fill="${gold}" filter="url(#${p}k)">${studs.join("")}</g>
  <rect x="192" y="0" width="8" height="800" fill="${gold}" opacity=".85" filter="url(#${p}i)"/>
  <circle cx="176" cy="420" r="13" fill="none" stroke="${gold}" stroke-width="3.5" filter="url(#${p}i)"/>
  <circle cx="176" cy="405" r="4.2" fill="${gold}" filter="url(#${p}k)"/>
  <!-- roses over the arch and in the panel's lower corner -->
  ${rose(106, 46, 9)}
  ${rose(150, 765, 6.5)}
</g>
</svg>`;
}
