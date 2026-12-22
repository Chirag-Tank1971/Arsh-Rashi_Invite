/**
 * Turkish dressing for the opening screen, behind the names and in front of the page: a tall
 * Ottoman arch drawn in fine gold with a faint tile pattern at its edges and gold sprigs climbing
 * it, and mosaic-glass lanterns on gold chains. After the jungle parts (html[data-opened]) the
 * arch draws itself in, the lanterns drop in on their chains and keep swaying, and their light
 * breathes. See "opening: Turkish arch and lanterns" in globals.css.
 */

// [x as % of the lantern row, chain length, size, delay s, sway s]
const LAMPS: [number, string, number, number, number][] = [
  [6, "30svh", 1, 1.5, 4.6],
  [21, "17svh", 0.82, 1.75, 3.9],
  [79, "20svh", 0.88, 1.65, 4.2],
  [94, "33svh", 1, 1.85, 5],
];
const GLASS = [
  ["#2f8f8a", "#b2333b", "#e39b2f", "#2c5fa8"],
  ["#b2333b", "#2f8f8a", "#2c5fa8", "#e39b2f"],
  ["#e39b2f", "#2c5fa8", "#b2333b", "#2f8f8a"],
  ["#2c5fa8", "#e39b2f", "#2f8f8a", "#b2333b"],
];

function Lantern({ colours, uid }: { colours: string[]; uid: string }) {
  // a mosaic lantern: ring, domed cap, onion body of coloured glass in a gold lattice, finial, tassel
  const panes: [number, number][] = [[20, 37], [12, 44], [28, 44], [20, 49], [14, 55], [26, 55], [20, 61]];
  return (
    <svg viewBox="0 0 40 100" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="55%" r="60%">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset=".45" stopColor="#ffc867" />
          <stop offset="1" stopColor="#c46a1d" />
        </radialGradient>
        <linearGradient id={`${uid}-gold`} x1="0" x2="1">
          <stop offset="0" stopColor="#9a6b1f" />
          <stop offset=".5" stopColor="#f0cf7e" />
          <stop offset="1" stopColor="#9a6b1f" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="3" r="2.4" fill="none" stroke="#b8862f" strokeWidth="1.2" />
      <path d="M14 11Q20 3 26 11Z" fill={`url(#${uid}-gold)`} />
      <rect x="11.5" y="10.5" width="17" height="3" rx="1" fill={`url(#${uid}-gold)`} />
      <path d="M12.5 13.5C7 19 9 25.5 20 25.5S33 19 27.5 13.5Z" fill={colours[0]} opacity=".9" />
      <path d="M12.5 13.5C7 19 9 25.5 20 25.5S33 19 27.5 13.5ZM20 13.5V25.5M15 14C13.5 19 15 24 17 25.3M25 14C26.5 19 25 24 23 25.3" fill="none" stroke="#c99a45" strokeWidth=".8" />
      <rect x="10" y="25.5" width="20" height="2.6" rx="1" fill={`url(#${uid}-gold)`} />
      {/* the glass body, lit from inside */}
      <path d="M10.5 28C2 39 4 57 20 67C36 57 38 39 29.5 28Z" fill={`url(#${uid}-glow)`} />
      {panes.map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 4.2}L${x + 3.4} ${y}L${x} ${y + 4.2}L${x - 3.4} ${y}Z`} fill={colours[i % 4]} opacity=".78" />
      ))}
      <path
        d="M10.5 28C2 39 4 57 20 67C36 57 38 39 29.5 28ZM20 28V67M14 28.5C9 40 11 55 20 67M26 28.5C31 40 29 55 20 67M6.5 41H33.5M5.6 52H34.4"
        fill="none" stroke="#b8862f" strokeWidth=".9"
      />
      <rect x="15" y="66" width="10" height="2.6" rx="1" fill={`url(#${uid}-gold)`} />
      <path d="M16.5 68.6H23.5L20 76Z" fill={`url(#${uid}-gold)`} />
      <circle cx="20" cy="77.5" r="1.8" fill="#b8862f" />
      <path d="M20 79V84M18 84.5C18.4 90 18.8 94 19 98M20 84.5V99M22 84.5C21.6 90 21.2 94 21 98" stroke="#a3262f" strokeWidth="1.1" fill="none" strokeLinecap="round" />
      <rect x="17.6" y="82.6" width="4.8" height="2.4" rx="1" fill="#b8862f" />
    </svg>
  );
}

/** a gold sprig: a short stem with leaves either side */
const SPRIG = "M0 0C2-6 2-12 0-18M0-5C-5-6-8-10-8-14C-4-13-1-10 0-5ZM0-5C5-6 8-10 8-14C4-13 1-10 0-5ZM0-12C-4-13-6-16-6-19C-3-18-1-16 0-12ZM0-12C4-13 6-16 6-19C3-18 1-16 0-12Z";
// points along the outer arch (left side) and the way the sprig leans there
const SPRIGS: [number, number, number][] = [
  [12, 820, 0], [12, 700, 0], [12, 580, -4], [12, 460, -6], [12, 340, -6], [16, 252, 8], [40, 156, 30], [80, 106, 46], [116, 78, 40],
];

// the arch: a broad Ottoman arch with a short pointed crown, so its point stays above the
// monogram on any screen (outer and inner line; the tiles fill the inner one)
const OUTER = "M12 900V200C12 122 78 92 118 72C136 62 146 50 150 30C154 50 164 62 182 72C222 92 288 122 288 200V900";
const INNER = "M26 900V206C26 134 86 106 124 88C140 79 147 68 150 54C153 68 160 79 176 88C214 106 274 134 274 206V900";

/**
 * The gold arch, laid behind the names (inside .op-intro, so it follows them). `id` keeps its
 * pattern and mask ids apart when the page shows it twice.
 */
export function TurkishArch({ id = "tz", className = "" }: { id?: string; className?: string }) {
  return (
    <svg className={`tz-arch ${className}`} viewBox="0 0 300 900" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id={`${id}-tile`} width="36" height="36" patternUnits="userSpaceOnUse">
          {/* an eight-pointed star in a lattice, as on an Iznik tile */}
          <path d="M18 6L21.5 14.5L30 18L21.5 21.5L18 30L14.5 21.5L6 18L14.5 14.5Z M18 0V6M18 30V36M0 18H6M30 18H36" fill="none" stroke="#b8862f" strokeWidth=".7" />
          <circle cx="18" cy="18" r="2" fill="#b8862f" />
        </pattern>
        {/* the tiles show at the arch's edges only, clear of the writing in the middle */}
        <radialGradient id={`${id}-fade`} cx="50%" cy="42%" r="60%">
          <stop offset=".55" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </radialGradient>
        <mask id={`${id}-edge`}>
          <rect width="300" height="900" fill={`url(#${id}-fade)`} />
        </mask>
      </defs>
      <path className="tz-fill" d={`${INNER}Z`} fill={`url(#${id}-tile)`} mask={`url(#${id}-edge)`} />
      <g className="tz-lines" fill="none" stroke="#b8862f">
        <path pathLength={1} strokeWidth="1.6" d={OUTER} />
        <path pathLength={1} strokeWidth=".8" d={INNER} />
      </g>
      {/* the finial at the peak: a crescent over a bead */}
      <g className="tz-fill" fill="#b8862f">
        <circle cx="150" cy="24" r="3.2" />
        <path d="M150 -4A9 9 0 1 0 159 7A7 7 0 1 1 150 -4Z" />
      </g>
      <g className="tz-fill" fill="#b8862f" opacity=".85">
        {SPRIGS.map(([x, y, r], i) => (
          <g key={i}>
            <path d={SPRIG} transform={`translate(${x} ${y}) rotate(${r})`} />
            <path d={SPRIG} transform={`translate(${300 - x} ${y}) rotate(${-r})`} />
          </g>
        ))}
      </g>
    </svg>
  );
}

/**
 * The mosaic lanterns on their chains, across the top of the opening screen. `lamps` and `id`
 * let another screen hang its own set (ids kept apart).
 */
export default function TurkishDecor({ lamps = LAMPS, id = "tzl" }: { lamps?: typeof LAMPS; id?: string }) {
  return (
    <div className="tz" aria-hidden="true">
      <div className="tz-lamps">
        {lamps.map(([x, len, size, delay, sway], i) => (
          <span
            key={i}
            className="tz-lamp"
            style={{ "--x": `${x}%`, "--len": len, "--k": size, "--d": `${delay}s`, "--sw": `${sway}s` } as React.CSSProperties}
          >
            <span className="tz-light" />
            <Lantern colours={GLASS[i % GLASS.length]} uid={`${id}${i}`} />
          </span>
        ))}
      </div>
    </div>
  );
}
