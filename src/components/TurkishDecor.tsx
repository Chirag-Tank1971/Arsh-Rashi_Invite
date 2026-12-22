/**
 * Turkish dressing for the opening screen, behind the names and in front of the page: a tall
 * Ottoman arch drawn in fine gold with gold sprigs climbing it. After the jungle parts (html[data-opened]) the arch draws itself in. See "opening: Turkish
 * arch" in globals.css.
 */

/** a gold sprig: a short stem with leaves either side */
const SPRIG = "M0 0C2-6 2-12 0-18M0-5C-5-6-8-10-8-14C-4-13-1-10 0-5ZM0-5C5-6 8-10 8-14C4-13 1-10 0-5ZM0-12C-4-13-6-16-6-19C-3-18-1-16 0-12ZM0-12C4-13 6-16 6-19C3-18 1-16 0-12Z";
// points along the outer arch (left side) and the way the sprig leans there
const SPRIGS: [number, number, number][] = [
  [12, 820, 0], [12, 700, 0], [12, 580, -4], [12, 460, -6], [12, 340, -6], [16, 252, 8], [40, 156, 30], [80, 106, 46], [116, 78, 40],
];

// the arch: a broad Ottoman arch with a short pointed crown, so its point stays above the
// monogram on any screen (an outer and an inner line)
const OUTER = "M12 900V200C12 122 78 92 118 72C136 62 146 50 150 30C154 50 164 62 182 72C222 92 288 122 288 200V900";
const INNER = "M26 900V206C26 134 86 106 124 88C140 79 147 68 150 54C153 68 160 79 176 88C214 106 274 134 274 206V900";

/** The gold arch, laid behind the names (inside .op-intro, so it follows them) */
export function TurkishArch({ className = "" }: { className?: string }) {
  return (
    <svg className={`tz-arch ${className}`} viewBox="0 0 300 900" preserveAspectRatio="none" aria-hidden="true">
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
