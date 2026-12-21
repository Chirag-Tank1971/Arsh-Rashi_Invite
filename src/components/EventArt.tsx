/* Hand-built SVG art for each function card. Every theme gets its own scene.
   All randomness is seeded, so the server and browser draw the same picture. */

import type { EventTheme } from "@/config/wedding";

const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- shared pieces ---------- */

/** A border motif tiled across the full width of the page (centre copy lines up with the column). */
function Strip({ className, viewBox, children }: { className: string; viewBox: string; children: React.ReactNode }) {
  return (
    <div className={`deco strip ${className}`} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox={viewBox}>
          {children}
        </svg>
      ))}
    </div>
  );
}

/** A cluster of three-bract bougainvillea/rose blooms with leaves. */
function Blooms({
  cx, cy, rx, ry, n, seed, colors, leaf = "#5d7a3a", center = "#fff3c4",
}: {
  cx: number; cy: number; rx: number; ry: number; n: number; seed: number;
  colors: string[]; leaf?: string; center?: string;
}) {
  const r = rng(seed);
  const leaves = Array.from({ length: Math.round(n / 3) }, (_, i) => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    return (
      <ellipse
        key={`l${i}`}
        cx={cx + Math.cos(a) * rx * d * 1.05}
        cy={cy + Math.sin(a) * ry * d * 1.05}
        rx={3.2}
        ry={7}
        fill={leaf}
        transform={`rotate(${r() * 180} ${cx + Math.cos(a) * rx * d * 1.05} ${cy + Math.sin(a) * ry * d * 1.05})`}
      />
    );
  });
  const flowers = Array.from({ length: n }, (_, i) => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    const s = 3 + r() * 3;
    const col = colors[Math.floor(r() * colors.length)];
    return (
      <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round(r() * 120)})`}>
        {[0, 120, 240].map((rot) => (
          <ellipse key={rot} cx={0} cy={-s * 0.8} rx={s * 0.75} ry={s} fill={col} transform={`rotate(${rot})`} />
        ))}
        <circle r={s * 0.28} fill={center} />
      </g>
    );
  });
  return (
    <g>
      {leaves}
      {flowers}
    </g>
  );
}

/** Points along a quadratic swag from (x0,y) to (x1,y), dipping to `depth`. */
function swag(x0: number, x1: number, y: number, depth: number, steps: number) {
  const mid = (x0 + x1) / 2;
  const c = y + depth * 2;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return {
      x: (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mid + t ** 2 * x1,
      y: (1 - t) ** 2 * y + 2 * (1 - t) * t * c + t ** 2 * y,
    };
  });
}

/* ================= HALDI — marigold courtyard ================= */

function HaldiBackdrop() {
  const anchors = [0, 75, 150, 225, 300];
  return (
    <Strip className="haldi-garland" viewBox="0 0 300 78">
        <rect width={300} height={5} fill="#b5651d" />
        {anchors.slice(0, -1).map((a, i) =>
          swag(a, anchors[i + 1], 5, 26, 12).map((p, k) => (
            <circle
              key={`${i}-${k}`}
              cx={p.x}
              cy={p.y}
              r={4.6}
              fill={k % 2 ? "#ffc12e" : "#f2780c"}
              stroke="#c75b0a"
              strokeWidth={0.8}
              strokeDasharray="1.5 1.5"
            />
          )),
        )}
        {anchors.map((x) => (
          <g key={x}>
            {[0, 1, 2, 3, 4].map((k) => (
              <circle key={k} cx={x} cy={12 + k * 9} r={4.2} fill={k % 2 ? "#f2780c" : "#ffc12e"} />
            ))}
            <path d={`M${x} 56 q5 8 0 16 q-5 -8 0 -16Z`} fill="#3e7a32" />
          </g>
        ))}
      </Strip>
  );
}

function HaldiArt({ uid }: { uid: string }) {
  return (
    <>
      

      <svg className="deco haldi-leaf left" viewBox="0 0 120 230" aria-hidden="true">
        <BananaLeaf />
      </svg>
      <svg className="deco haldi-leaf right" viewBox="0 0 120 230" aria-hidden="true">
        <BananaLeaf />
      </svg>

      <svg className="deco haldi-urli" viewBox="0 0 220 96" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-brass`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6d27a" />
            <stop offset="1" stopColor="#9c6a1e" />
          </linearGradient>
        </defs>
        <ellipse cx={110} cy={90} rx={80} ry={5} fill="rgba(90,40,0,.18)" />
        <path d="M24 44 Q110 120 196 44Z" fill={`url(#${uid}-brass)`} />
        <ellipse cx={110} cy={44} rx={86} ry={11} fill="#f3cf73" stroke="#9c6a1e" strokeWidth={1.5} />
        <ellipse cx={110} cy={45} rx={76} ry={7} fill="#f6a24b" opacity={0.6} />
        {[52, 74, 98, 122, 146, 168].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy={43 + (i % 2) * 2} r={7.5} fill={i % 2 ? "#ffc12e" : "#f2780c"} stroke="#c75b0a" strokeWidth={1} strokeDasharray="2 1.5" />
            <circle cx={x} cy={43 + (i % 2) * 2} r={2.2} fill="#8a3b00" />
          </g>
        ))}
        {[8, 212].map((x) => (
          <g key={x}>
            <path d={`M${x - 11} 76 Q${x} 92 ${x + 11} 76Z`} fill="#b5651d" />
            <path d={`M${x} 76 c-4 -6 -2 -12 0 -16 c2 4 4 10 0 16Z`} fill="#ffb02e" />
          </g>
        ))}
      </svg>
    </>
  );
}

function BananaLeaf() {
  const veins = Array.from({ length: 11 }, (_, i) => 30 + i * 16);
  return (
    <g>
      <path d="M62 230 C18 170 6 96 40 8 C78 74 96 156 62 230Z" fill="#4f8a2e" />
      <path d="M62 230 C30 180 26 110 40 8" stroke="#8fc55a" strokeWidth={2} fill="none" />
      {veins.map((y) => (
        <path key={y} d={`M${40 - (y - 8) * -0.05} ${y} l26 ${-14}`} stroke="#3c6d22" strokeWidth={1} opacity={0.7} />
      ))}
    </g>
  );
}

/* ================= MEHENDI — Turkish courtyard ================= */

function Lantern({ x, y, s, id }: { x: number; y: number; s: number; id: string }) {
  return (
    <g>
      <line x1={x} y1={0} x2={x} y2={y} stroke="#b8862f" strokeWidth={1.4} />
      <circle cx={x} cy={y + 30 * s} r={44 * s} fill={`url(#${id}-glow)`} />
      <path d={`M${x - 11 * s} ${y + 9 * s} Q${x} ${y - 5 * s} ${x + 11 * s} ${y + 9 * s}Z`} fill="#c99a3c" />
      <ellipse cx={x} cy={y + 31 * s} rx={24 * s} ry={23 * s} fill={`url(#${id}-mosaic)`} />
      <ellipse cx={x} cy={y + 31 * s} rx={24 * s} ry={23 * s} fill={`url(#${id}-tess)`} opacity={0.65} />
      {[-12, 0, 12].map((d) => (
        <path
          key={d}
          d={`M${x - 23 * s} ${y + (31 + d) * s} Q${x} ${y + (37 + d) * s} ${x + 23 * s} ${y + (31 + d) * s}`}
          stroke="#d9b05a"
          strokeWidth={1}
          fill="none"
        />
      ))}
      <path d={`M${x - 13 * s} ${y + 52 * s} L${x + 13 * s} ${y + 52 * s} L${x} ${y + 74 * s}Z`} fill="#c99a3c" />
      <circle cx={x} cy={y + 77 * s} r={3 * s} fill="#c99a3c" />
    </g>
  );
}

function MehendiArt({ uid }: { uid: string }) {
  const pink = ["#c2185b", "#d81b60", "#ad1457", "#e9407a", "#b0124f"];
  return (
    <>
      <svg className="deco m-lanterns" viewBox="0 0 160 230" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-mosaic`} cx="40%" cy="40%">
            <stop offset="0" stopColor="#fff1b0" />
            <stop offset=".45" stopColor="#f28c28" />
            <stop offset=".8" stopColor="#c0392b" />
            <stop offset="1" stopColor="#6b1d1d" />
          </radialGradient>
          <radialGradient id={`${uid}-glow`}>
            <stop offset="0" stopColor="rgba(255,190,90,.55)" />
            <stop offset="1" stopColor="rgba(255,190,90,0)" />
          </radialGradient>
          <pattern id={`${uid}-tess`} width={7} height={7} patternUnits="userSpaceOnUse">
            <path d="M3.5 0 L7 3.5 L3.5 7 L0 3.5Z" fill="none" stroke="#1f4fa3" strokeWidth={0.9} />
          </pattern>
        </defs>
        <Lantern x={46} y={52} s={1} id={uid} />
        <Lantern x={118} y={22} s={0.75} id={uid} />
      </svg>

      <svg className="deco m-bloom-tr" viewBox="0 0 200 210" aria-hidden="true">
        <path d="M200 10 C150 30 120 20 80 6 M200 80 C170 90 160 120 150 170" stroke="#6b4a2a" strokeWidth={2} fill="none" />
        <Blooms cx={150} cy={36} rx={80} ry={40} n={70} seed={7} colors={pink} />
        <Blooms cx={184} cy={120} rx={26} ry={70} n={38} seed={19} colors={pink} />
      </svg>

      <svg className="deco m-vase" viewBox="0 0 170 230" aria-hidden="true">
        <Blooms cx={78} cy={78} rx={74} ry={58} n={80} seed={31} colors={pink} />
        <path
          d="M60 230 C24 228 18 172 42 146 C54 132 50 122 52 112 L98 112 C100 122 96 132 108 146 C132 172 126 228 90 230Z"
          fill="#f6f0e2"
          stroke="#1f3f8f"
          strokeWidth={2}
        />
        <path d="M30 176 Q75 196 120 176 M26 200 Q75 220 124 200" stroke="#1f3f8f" strokeWidth={4} fill="none" />
        <path d="M75 150 l10 14 l-10 14 l-10 -14Z M45 162 l6 8 l-6 8 l-6 -8Z M105 162 l6 8 l-6 8 l-6 -8Z" fill="#1f3f8f" />
        <circle cx={75} cy={164} r={3} fill="#c0392b" />
        <rect x={50} y={108} width={50} height={6} rx={2} fill="#c99a3c" />
      </svg>

      <svg className="deco m-skyline" viewBox="0 0 220 170" aria-hidden="true">
        <g fill="#8a90c4" opacity={0.75}>
          <path d="M72 98 Q72 62 110 58 Q148 62 148 98Z" />
          <path d="M52 98 Q52 80 68 78 Q84 80 84 98Z M136 98 Q136 80 152 78 Q168 80 168 98Z" />
          <rect x={46} y={96} width={128} height={22} />
          {[34, 58, 162, 186].map((x, i) => (
            <g key={x}>
              <rect x={x - 3} y={i % 3 === 0 ? 46 : 36} width={6} height={80} />
              <path d={`M${x - 4} ${i % 3 === 0 ? 46 : 36} L${x} ${i % 3 === 0 ? 30 : 20} L${x + 4} ${i % 3 === 0 ? 46 : 36}Z`} />
              <rect x={x - 5} y={i % 3 === 0 ? 70 : 60} width={10} height={3} />
            </g>
          ))}
          <rect x={108} y={44} width={4} height={14} />
        </g>
        <rect x={0} y={118} width={220} height={52} fill="#a7b3d6" opacity={0.45} />
        {[126, 136, 148].map((y) => (
          <path key={y} d={`M${10 + (y % 20)} ${y} h${60 + (y % 30)}`} stroke="#fff" strokeWidth={1} opacity={0.6} />
        ))}
        <g transform="translate(170 104)">
          <path d="M-8 22 C-30 42 -36 58 -38 64 Q0 76 38 64 C36 58 30 42 8 22Z" fill="#fbf5ea" stroke="#d9c9a8" strokeWidth={1} />
          <path d="M-6 4 L-22 -16 M6 4 L22 -18" stroke="#fbf5ea" strokeWidth={4} strokeLinecap="round" />
          <path d="M-6 0 L6 0 L8 22 L-8 22Z" fill="#fbf5ea" />
          <rect x={-8} y={17} width={16} height={4} fill="#8b1a2b" />
          <circle cy={-6} r={5} fill="#e8c39e" />
          <rect x={-4.5} y={-24} width={9} height={14} rx={1.5} fill="#8b2d1a" />
        </g>
      </svg>
    </>
  );
}

/* ================= SANGEET — a night of music ================= */

function SangeetBackdrop({ uid }: { uid: string }) {
  const bulbs = [...swag(0, 150, 6, 18, 9), ...swag(150, 300, 6, 18, 9)];
  const bulbs2 = swag(-20, 320, 2, 30, 18);
  return (
    <>
      <svg className="deco s-beams" viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(255,240,200,.5)" />
            <stop offset="1" stopColor="rgba(255,240,200,0)" />
          </linearGradient>
        </defs>
        <polygon className="beam beam-l" points="4,0 12,0 70,150 30,150" fill={`url(#${uid}-beam)`} />
        <polygon className="beam beam-r" points="88,0 96,0 70,150 30,150" fill={`url(#${uid}-beam)`} opacity={0.8} />
      </svg>
      <svg className="deco s-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M7 0 H93 L100 5 V95 L93 100 H7 L0 95 V5Z" fill="none" stroke="#e3bd6b" strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
        <path d="M9 2 H91 L98 7 V93 L91 98 H9 L2 93 V7Z" fill="none" stroke="#ff5fa2" strokeWidth={1} opacity={0.7} vectorEffect="non-scaling-stroke" />
      </svg>
      <Strip className="s-lights" viewBox="0 0 300 70">
        <path d={`M${bulbs.map((p) => `${p.x} ${p.y}`).join(" L")}`} stroke="#3a3050" strokeWidth={1} fill="none" />
        <path d={`M${bulbs2.map((p) => `${p.x} ${p.y}`).join(" L")}`} stroke="#3a3050" strokeWidth={1} fill="none" />
        {[...bulbs, ...bulbs2].map((p, i) => (
          <circle key={i} className="bulb" cx={p.x} cy={p.y + 3} r={2.8} fill={i % 3 === 0 ? "#ffd2ec" : "#ffe7a0"} />
        ))}
      </Strip>
    </>
  );
}

function SangeetArt() {
  return (
    <>
      

      

      

      <svg className="deco s-notes" viewBox="0 0 300 80" aria-hidden="true">
        {[
          [30, 50, 1, "#e3bd6b"], [70, 22, 0.8, "#ff5fa2"], [236, 30, 1, "#ff5fa2"], [272, 58, 0.8, "#e3bd6b"],
        ].map(([x, y, s, c], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${i % 2 ? 12 : -10})`} fill={c as string}>
            <ellipse cx={0} cy={14} rx={6} ry={4.5} transform="rotate(-20 0 14)" />
            <rect x={4.5} y={-12} width={1.8} height={26} />
            {i % 2 ? <path d="M6.3 -12 q10 6 6 16 q2 -8 -6 -10Z" /> : <><ellipse cx={18} cy={10} rx={6} ry={4.5} transform="rotate(-20 18 10)" /><rect x={22.5} y={-16} width={1.8} height={26} /><path d="M6.3 -12 L24 -16 L24 -11 L6.3 -7Z" /></>}
          </g>
        ))}
      </svg>

      <svg className="deco s-dhol" viewBox="0 0 240 110" aria-hidden="true">
        {[14, 30, 46, 62, 178, 194, 210, 226].map((x, i) => {
          const h = [36, 58, 24, 46, 50, 28, 62, 34][i];
          return <rect key={x} x={x - 5} y={104 - h} width={10} height={h} rx={2} fill={i % 2 ? "#ff5fa2" : "#e3bd6b"} opacity={0.85} />;
        })}
        <path d="M74 16 Q120 -6 166 16" stroke="#e3bd6b" strokeWidth={2} fill="none" />
        <path d="M78 40 Q120 26 162 40 L162 92 Q120 106 78 92Z" fill="#b3122a" />
        <path d="M78 40 Q120 26 162 40 L162 48 Q120 34 78 48Z M78 84 Q120 98 162 84 L162 92 Q120 106 78 92Z" fill="#e3bd6b" />
        <polyline
          points={Array.from({ length: 9 }, (_, i) => `${82 + i * 10},${i % 2 ? 86 : 46}`).join(" ")}
          stroke="#f6e7c1"
          strokeWidth={1.5}
          fill="none"
        />
        <ellipse cx={78} cy={66} rx={11} ry={27} fill="#f3e2c0" stroke="#e3bd6b" strokeWidth={2} />
        <ellipse cx={162} cy={66} rx={11} ry={27} fill="#f3e2c0" stroke="#e3bd6b" strokeWidth={2} />
        <path d="M150 10 l40 -8" stroke="#e3bd6b" strokeWidth={3} strokeLinecap="round" />
      </svg>
    </>
  );
}

/* ================= WEDDING — the mandap ================= */

function WeddingBackdrop() {
  const anchors = [0, 60, 120, 180, 240, 300];
  return (
    <Strip className="w-drapes" viewBox="0 0 300 96">
        <rect width={300} height={7} fill="#e3bd6b" />
        {anchors.slice(0, -1).map((a, i) => {
          const b = anchors[i + 1];
          const m = (a + b) / 2;
          return (
            <g key={a}>
              <path d={`M${a} 6 Q${m} 62 ${b} 6 Q${m} 30 ${a} 6Z`} fill="#fff5e4" stroke="#e3bd6b" strokeWidth={1} />
              <path d={`M${a + 6} 10 Q${m} 44 ${b - 6} 10`} stroke="#f0dcc0" strokeWidth={1} fill="none" />
            </g>
          );
        })}
        {anchors.map((x) => (
          <g key={x}>
            {Array.from({ length: 8 }, (_, k) => (
              <circle key={k} cx={x} cy={12 + k * 8} r={2.6} fill="#fffaf0" stroke="#e8dcc0" strokeWidth={0.5} />
            ))}
            <circle cx={x} cy={80} r={4.5} fill="#c0102e" />
            <circle cx={x} cy={80} r={2} fill="#ff5a6e" />
          </g>
        ))}
      </Strip>
  );
}

function WeddingArt({ uid }: { uid: string }) {
  return (
    <>
      <div className="deco w-pillar left" aria-hidden="true" />
      <div className="deco w-pillar right" aria-hidden="true" />

      

      <svg className="deco w-altar" viewBox="0 0 240 110" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-fire`} cx="50%" cy="80%">
            <stop offset="0" stopColor="rgba(255,200,90,.7)" />
            <stop offset="1" stopColor="rgba(255,200,90,0)" />
          </radialGradient>
        </defs>
        <circle cx={120} cy={56} r={50} fill={`url(#${uid}-fire)`} />
        <path className="flame" d="M120 18 C134 38 140 52 128 66 C134 50 124 44 120 36 C116 46 104 52 112 66 C98 54 106 36 120 18Z" fill="#ff8a1f" />
        <path className="flame f2" d="M120 34 C128 46 130 56 122 66 C124 56 118 52 116 46 C114 54 110 58 114 66 C106 58 110 46 120 34Z" fill="#ffd43b" />
        <rect x={78} y={66} width={84} height={10} fill="#e3bd6b" />
        <rect x={68} y={76} width={104} height={12} fill="#b5651d" />
        <rect x={58} y={88} width={124} height={14} fill="#8a4a16" />
        <path d="M68 76 h104 M58 88 h124 M58 102 h124" stroke="#e3bd6b" strokeWidth={1.5} />
        {[22, 218].map((x) => (
          <g key={x}>
            <path d={`M${x - 16} 72 C${x - 24} 96 ${x - 10} 104 ${x} 104 C${x + 10} 104 ${x + 24} 96 ${x + 16} 72 C${x + 10} 66 ${x - 10} 66 ${x - 16} 72Z`} fill="#c97b2a" stroke="#e3bd6b" strokeWidth={1.5} />
            <path d={`M${x - 16} 82 Q${x} 88 ${x + 16} 82`} stroke="#e3bd6b" strokeWidth={2} fill="none" />
            {[-40, -15, 15, 40].map((r) => (
              <ellipse key={r} cx={x} cy={58} rx={4} ry={13} fill="#3e7a32" transform={`rotate(${r} ${x} 68)`} />
            ))}
            <circle cx={x} cy={58} r={9} fill="#7a4a22" />
            <path d={`M${x - 4} 52 q4 -6 8 0`} stroke="#c9a46a" strokeWidth={1.2} fill="none" />
          </g>
        ))}
      </svg>
    </>
  );
}

/* ================= RECEPTION — champagne evening ================= */

function ReceptionArt() {
  const blush = ["#e8a0a8", "#f2c4c8", "#d97a8a", "#f6d6d0"];
  return (
    <>
      <svg className="deco r-chandelier" viewBox="0 0 140 120" aria-hidden="true">
        <line x1={70} y1={0} x2={70} y2={30} stroke="#b8894a" strokeWidth={1.5} />
        <path d="M30 44 Q70 70 110 44" stroke="#b8894a" strokeWidth={2} fill="none" />
        <path d="M44 66 Q70 84 96 66" stroke="#b8894a" strokeWidth={2} fill="none" />
        {[30, 50, 70, 90, 110].map((x, i) => (
          <g key={x}>
            <rect x={x - 2} y={30 + (i === 2 ? 0 : 4)} width={4} height={10} fill="#fffaf0" />
            <ellipse cx={x} cy={28 + (i === 2 ? 0 : 4)} rx={2.4} ry={4} fill="#ffd36b" />
            <circle cx={x} cy={30 + (i === 2 ? 0 : 4)} r={9} fill="rgba(255,220,140,.25)" />
          </g>
        ))}
        {Array.from({ length: 11 }, (_, i) => {
          const x = 36 + i * 6.8;
          const y = 50 + Math.sin((i / 10) * Math.PI) * 14;
          return <path key={i} d={`M${x} ${y} l2.5 6 l-2.5 6 l-2.5 -6Z`} fill="#fff" stroke="#d9c4a0" strokeWidth={0.5} />;
        })}
        {Array.from({ length: 7 }, (_, i) => {
          const x = 48 + i * 7.3;
          const y = 72 + Math.sin((i / 6) * Math.PI) * 9;
          return <path key={i} d={`M${x} ${y} l2.5 6 l-2.5 6 l-2.5 -6Z`} fill="#fff" stroke="#d9c4a0" strokeWidth={0.5} />;
        })}
        <path d="M70 84 l4 10 l-4 10 l-4 -10Z" fill="#fff" stroke="#d9c4a0" strokeWidth={0.6} />
      </svg>

      <svg className="deco r-bloom left" viewBox="0 0 160 150" aria-hidden="true">
        <Blooms cx={40} cy={110} rx={70} ry={50} n={55} seed={43} colors={blush} leaf="#8aa07a" center="#fff6e8" />
      </svg>
      <svg className="deco r-bloom right" viewBox="0 0 160 150" aria-hidden="true">
        <Blooms cx={120} cy={110} rx={70} ry={50} n={55} seed={59} colors={blush} leaf="#8aa07a" center="#fff6e8" />
      </svg>

      <svg className="deco r-glasses" viewBox="0 0 140 110" aria-hidden="true">
        {[
          { x: 52, r: -14 },
          { x: 88, r: 14 },
        ].map(({ x, r }) => (
          <g key={x} transform={`rotate(${r} ${x} 100)`}>
            <path d={`M${x - 9} 14 L${x + 9} 14 L${x + 7} 56 Q${x} 64 ${x - 7} 56Z`} fill="rgba(255,255,255,.6)" stroke="#b8894a" strokeWidth={1.2} />
            <path d={`M${x - 8} 28 L${x + 8} 28 L${x + 7} 56 Q${x} 64 ${x - 7} 56Z`} fill="#f3d08a" />
            <line x1={x} y1={62} x2={x} y2={96} stroke="#b8894a" strokeWidth={1.5} />
            <ellipse cx={x} cy={98} rx={10} ry={2.5} fill="#b8894a" />
          </g>
        ))}
        {[
          [70, 10, 6], [40, 24, 4], [104, 20, 4.5],
        ].map(([x, y, s], i) => (
          <path key={i} d={`M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3}Z`} fill="#d4a94f" />
        ))}
      </svg>
    </>
  );
}

/* ---------- dividers, one motif per function ---------- */

export function Divider({ theme }: { theme: EventTheme }) {
  const motif = {
    haldi: (
      <g>
        <circle cx={60} cy={10} r={8.5} fill="#f2780c" stroke="#c75b0a" strokeDasharray="2 1.5" />
        <circle cx={60} cy={10} r={5.5} fill="#ffc12e" />
        <circle cx={60} cy={10} r={2} fill="#8a3b00" />
      </g>
    ),
    mehendi: (
      <g>
        <circle cx={60} cy={10} r={9} fill="#1f4fa3" />
        <circle cx={60} cy={10} r={6.3} fill="#fff" />
        <circle cx={60} cy={10} r={4.4} fill="#6fb3e8" />
        <circle cx={60} cy={10} r={2.1} fill="#111" />
      </g>
    ),
    sangeet: (
      <g fill="currentColor">
        <ellipse cx={57} cy={14} rx={4.5} ry={3.3} transform="rotate(-20 57 14)" />
        <rect x={60.5} y={0} width={1.4} height={14} />
        <path d="M61.9 0 q7 4 4 11 q1 -6 -4 -7Z" />
      </g>
    ),
    wedding: (
      <g>
        <path d="M50 10 Q60 22 70 10Z" fill="currentColor" />
        <path d="M60 10 c-3 -4 -2 -8 0 -10 c2 2 3 6 0 10Z" fill="#ffb02e" />
      </g>
    ),
    reception: <path d="M60 2 L67 10 L60 18 L53 10Z" fill="currentColor" />,
  }[theme];
  return (
    <svg className="card-divider" viewBox="0 0 120 20" aria-hidden="true">
      <path d="M4 10 H44 M76 10 H116" stroke="currentColor" strokeWidth={1} />
      <path d="M40 10 l4 -3 l4 3 l-4 3Z M72 10 l4 -3 l4 3 l-4 3Z" fill="currentColor" />
      {motif}
    </svg>
  );
}

/** Full-bleed pieces: they span the whole page. */
export function EventBackdrop({ theme, uid }: { theme: EventTheme; uid: string }) {
  switch (theme) {
    case "haldi":
      return <HaldiBackdrop />;
    case "sangeet":
      return <SangeetBackdrop uid={uid} />;
    case "wedding":
      return <WeddingBackdrop />;
    default:
      return null; // mehendi tiles and reception frame are CSS
  }
}

/** Pieces placed around the text column. */
export default function EventArt({ theme, uid }: { theme: EventTheme; uid: string }) {
  switch (theme) {
    case "haldi":
      return <HaldiArt uid={uid} />;
    case "mehendi":
      return <MehendiArt uid={uid} />;
    case "sangeet":
      return <SangeetArt />;
    case "reception":
      return <ReceptionArt />;
    default:
      return <WeddingArt uid={uid} />;
  }
}
