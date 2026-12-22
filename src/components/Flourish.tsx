/**
 * A gold-foil divider: an eight-pointed Iznik star between two sweeping, curling lines.
 * The lines carry pathLength 1, so CSS can draw them in (see ".flourish" in globals.css).
 * `id` keeps its gradient's id unique on the page.
 */
const STAR =
  "M129 12L123.7 13.53L126.36 18.36L121.53 15.7L120 21L118.47 15.7L113.64 18.36L116.3 13.53L111 12L116.3 10.47L113.64 5.64L118.47 8.3L120 3L121.53 8.3L126.36 5.64L123.7 10.47Z";
// the left half, from the star outwards; the right half is its mirror image
const SWEEP = "M107 12C97 12 91 16.5 81 16.5C67 16.5 61 7.5 45 7.5C33 7.5 25 12 11 12";
const CURL = "M81 16.5C74.5 16.5 72 10.5 76.5 9.3C80 8.4 81.6 12.2 78.8 13.2";
const LEAF = "M45 7.5C49 3.6 54.5 3.2 57.5 4.6C54 7.4 49.5 8 45 7.5Z";

export default function Flourish({ id, className = "" }: { id: string; className?: string }) {
  const g = `fl-${id}`;
  const half = (
    <>
      <path className="fl-line" pathLength={1} d={SWEEP} />
      <path className="fl-line" pathLength={1} d={CURL} />
      <path className="fl-leaf" d={LEAF} fill={`url(#${g})`} stroke="none" />
      <circle className="fl-dot" cx="6.5" cy="12" r="1.9" fill={`url(#${g})`} stroke="none" />
    </>
  );
  return (
    <svg className={`flourish ${className}`} viewBox="0 0 240 24" aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" x2="240" y1="0" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8a6420" />
          <stop offset=".22" stopColor="#d4ac55" />
          <stop offset=".4" stopColor="#f3dc9c" />
          <stop offset=".5" stopColor="#c9a04a" />
          <stop offset=".62" stopColor="#f0d48e" />
          <stop offset=".8" stopColor="#b8862f" />
          <stop offset="1" stopColor="#7d5a1c" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${g})`} strokeWidth="1.3" strokeLinecap="round">
        {half}
        <g transform="matrix(-1 0 0 1 240 0)">{half}</g>
      </g>
      <path className="fl-star" d={STAR} fill={`url(#${g})`} />
      <circle cx="120" cy="12" r="1.6" fill="#fffaf0" />
    </svg>
  );
}
