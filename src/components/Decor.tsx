/* Decorative SVG art: marigold toran, palace skyline, jharokha arch, door, diyas. */
import Image from "next/image";

export function Toran() {
  const n = 28;
  const gap = 46;
  const width = n * gap;
  const strings = Array.from({ length: n }, (_, i) => {
    const x = i * gap + gap / 2;
    const len = 4 + Math.round(3 * Math.abs(Math.sin(i * 0.9)));
    const lx = x + gap / 2;
    return (
      <g key={i}>
        {Array.from({ length: len }, (_, k) => (
          <circle
            key={k}
            cx={x}
            cy={18 + k * 12.5}
            r={6.6}
            fill={k % 2 ? "#ffb627" : "#f28c28"}
            stroke="#d9661a"
            strokeWidth={1.2}
            strokeDasharray="2 2"
          />
        ))}
        <circle cx={x} cy={18 + len * 12.5} r={3} fill="#b3122a" />
        <path d={`M${lx} 8 Q${lx + 9} 26 ${lx} 44 Q${lx - 9} 26 ${lx} 8Z`} fill="#3e7a32" />
        <path d={`M${lx} 11 V40`} stroke="#7fae5a" strokeWidth={1} />
      </g>
    );
  });
  return (
    <div className="toran-slot" aria-hidden="true">
      <svg className="toran" viewBox={`0 0 ${width} 110`} preserveAspectRatio="xMidYMin slice">
        <path d={`M0 8 H${width}`} stroke="#c9a14a" strokeWidth={4} />
        {strings}
      </svg>
    </div>
  );
}

export function Palace({ id }: { id: string }) {
  const domeId = `dome-${id}`;
  const blocks: [number, number, number, number][] = [
    [0, 236, 1200, 84],
    [70, 206, 60, 32], [1070, 206, 60, 32],
    [250, 140, 80, 180], [870, 140, 80, 180],
    [360, 180, 480, 140], [350, 174, 500, 8],
    [400, 148, 44, 30], [756, 148, 44, 30],
    [530, 140, 140, 40],
  ];
  for (let x = 0; x < 1200; x += 24) if (x < 350 || x > 850) blocks.push([x, 226, 12, 12]);
  const domes: [number, number, number, number][] = [
    [64, 160, 72, 52], [1064, 160, 72, 52],
    [245, 66, 90, 84], [865, 66, 90, 84],
    [394, 104, 56, 50], [750, 104, 56, 50],
    [505, 6, 190, 156],
  ];
  const wins: [number, number][] = [];
  for (let x = 388; x <= 812; x += 34) if (x < 556 || x > 636) wins.push([x, 202], [x, 254]);
  for (const x of [270, 296, 890, 916]) for (const y of [168, 210, 252]) wins.push([x, y]);
  for (let x = 30; x < 1200; x += 62) if (x < 330 || x > 870) wins.push([x, 266]);
  wins.push([94, 214], [1094, 214]);

  const shape = (
    <>
      {blocks.map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} />
      ))}
      {domes.map(([x, y, w, h], i) => (
        <use key={i} href={`#${domeId}`} x={x} y={y} width={w} height={h} />
      ))}
    </>
  );
  const wash = (seed: number, wobble: number) => `wash-${id}-${seed}-${wobble}`;

  // Painted in watercolour to match the event cards: the building is two translucent washes,
  // slightly out of register, each with wobbly bled edges, blotchy pigment that pools darker at
  // the edges, and paper grain. The lit windows are a separate layer on top (.palace-lights), so
  // their flicker never makes the browser repaint these (costly) filters.
  return (
    <div className="palace-slot" aria-hidden="true">
      <svg className="palace" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice">
        <defs>
          <symbol id={domeId} viewBox="0 0 100 130">
            <path d="M50 18 C53 42 99 62 92 106 L92 130 L8 130 L8 106 C1 62 47 42 50 18Z" />
            <rect x={48} y={0} width={4} height={22} />
            <circle cx={50} cy={6} r={5} />
          </symbol>
          {[
            [3, 9],
            [11, 5],
            [7, 14],
          ].map(([seed, wobble]) => (
            <filter key={seed} id={wash(seed, wobble)} x="-4%" y="-12%" width="108%" height="124%" colorInterpolationFilters="sRGB">
              {/* bled, wobbly edges */}
              <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={3} seed={seed} result="edgeNoise" />
              <feDisplacementMap in="SourceGraphic" in2="edgeNoise" scale={wobble} xChannelSelector="R" yChannelSelector="G" result="bled" />
              {/* pigment pools at the edges: full strength there, thinner in the middle */}
              <feGaussianBlur in="bled" stdDeviation={4} result="soft" />
              <feComposite in="bled" in2="soft" operator="arithmetic" k2={1.7} k3={-1} result="pooled" />
              {/* uneven, blotchy wash */}
              <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves={2} seed={seed + 20} result="blotNoise" />
              <feColorMatrix in="blotNoise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.5 0 0 0 0.05" result="blot" />
              <feComposite in="pooled" in2="blot" operator="in" result="washed" />
              {/* paper grain showing through */}
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={seed + 40} result="grainNoise" />
              <feColorMatrix in="grainNoise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.7 0 0 0 0.6" result="grain" />
              <feComposite in="washed" in2="grain" operator="in" />
            </filter>
          ))}
        </defs>
        <path className="hills" filter={`url(#${wash(7, 14)})`} d="M0 214 Q150 150 320 192 T640 168 T960 186 T1200 158 V320 H0Z" />
        {/* a lighter wash laid first, a little offset, then the deeper one over it */}
        <g className="mass-under" filter={`url(#${wash(11, 5)})`} transform="translate(-3 -4)">
          {shape}
        </g>
        <g className="mass" filter={`url(#${wash(3, 9)})`}>
          {shape}
        </g>
      </svg>
      <svg className="palace palace-lights" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice">
        <defs>
          {/* lamplight blooming into wet paint */}
          <filter id={`bloom-${id}`} x="-150%" y="-80%" width="400%" height="260%">
            <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves={2} seed={5} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={3} xChannelSelector="R" yChannelSelector="G" result="wobbly" />
            <feGaussianBlur in="wobbly" stdDeviation={5} result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="halo" />
              <feMergeNode in="wobbly" />
            </feMerge>
          </filter>
        </defs>
        {/* the bloom sits on each light, so a flickering window only repaints its own small patch */}
        {wins.map(([x, y], i) => (
          <rect key={i} className="win" x={x} y={y} width={9} height={17} rx={4.5} filter={`url(#bloom-${id})`} />
        ))}
        <path className="door-glow" d="M570 320 V268 Q600 230 630 268 V320Z" filter={`url(#bloom-${id})`} />
      </svg>
    </div>
  );
}

/**
 * One leaf of the palace doors, painted in watercolour. The painting is lib/doorArt.ts, rendered
 * to public/art by scripts/paint-art.mjs: live SVG filters this big made the page slow to start.
 */
export function DoorArt({ side }: { side: "left" | "right" }) {
  return (
    <Image className="door-art" src={`/art/door-${side}.webp`} alt="" fill sizes="51vw" preload />
  );
}

export function Diyas({ count = 9 }: { count?: number }) {
  return (
    <div className="diyas" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="diya" />
      ))}
    </div>
  );
}

export function OmMark() {
  return (
    <div className="ganesh" aria-hidden="true">
      <svg viewBox="0 0 64 64">
        <circle cx={32} cy={32} r={30} fill="none" stroke="currentColor" strokeWidth={1} />
        <circle cx={32} cy={32} r={24} fill="none" stroke="currentColor" strokeWidth={0.6} strokeDasharray="2 3" />
        <text x={32} y={43} textAnchor="middle" fontSize={30} fill="currentColor" style={{ fontFamily: "var(--deva)" }}>
          ॐ
        </text>
      </svg>
    </div>
  );
}
