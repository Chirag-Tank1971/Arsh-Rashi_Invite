/* Decorative SVG art: marigold toran, palace skyline, jharokha arch, door, diyas. */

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

  return (
    <div className="palace-slot" aria-hidden="true">
      <svg className="palace" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice">
        <defs>
          <symbol id={domeId} viewBox="0 0 100 130">
            <path d="M50 18 C53 42 99 62 92 106 L92 130 L8 130 L8 106 C1 62 47 42 50 18Z" />
            <rect x={48} y={0} width={4} height={22} />
            <circle cx={50} cy={6} r={5} />
          </symbol>
        </defs>
        <path className="hills" d="M0 214 Q150 150 320 192 T640 168 T960 186 T1200 158 V320 H0Z" />
        <g className="mass">
          {blocks.map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} />
          ))}
          {domes.map(([x, y, w, h], i) => (
            <use key={i} href={`#${domeId}`} x={x} y={y} width={w} height={h} />
          ))}
        </g>
        <g>
          {wins.map(([x, y], i) => (
            <rect key={i} className="win" x={x} y={y} width={9} height={17} rx={4.5} />
          ))}
        </g>
        <path className="door-glow" d="M570 320 V268 Q600 230 630 268 V320Z" />
      </svg>
    </div>
  );
}

export function DoorArt({ side }: { side: "left" | "right" }) {
  const gold = "#d4af6a";
  const wood = `wood-${side}`;
  const jaali = `jaali-${side}`;
  const panel = "M32 400 V170 Q32 78 106 64 Q180 78 180 170 V400Z";
  return (
    <svg viewBox="0 0 200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={wood} x1="0" x2="1">
          <stop offset="0" stopColor="#5e1020" />
          <stop offset="1" stopColor="#3c0913" />
        </linearGradient>
        <pattern id={jaali} width={20} height={20} patternUnits="userSpaceOnUse">
          <path d="M10 0 L20 10 L10 20 L0 10Z" fill="none" stroke={gold} strokeWidth={1} />
          <circle cx={10} cy={10} r={2} fill={gold} />
        </pattern>
      </defs>
      <g transform={side === "right" ? "translate(200 0) scale(-1 1)" : undefined}>
        <rect width={200} height={800} fill={`url(#${wood})`} />
        <rect x={10} y={10} width={180} height={780} fill="none" stroke={gold} strokeWidth={3} />
        <rect x={18} y={18} width={164} height={764} fill="none" stroke={gold} strokeWidth={1} opacity={0.5} />
        <path d={panel} fill="#26050c" stroke={gold} strokeWidth={2.5} />
        <path d={panel} fill={`url(#${jaali})`} opacity={0.75} />
        <rect x={32} y={440} width={148} height={310} rx={3} fill="none" stroke={gold} strokeWidth={2.5} />
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={56 + (i % 4) * 33} cy={478 + Math.floor(i / 4) * 47} r={5} fill={gold} />
        ))}
        <rect x={192} y={0} width={8} height={800} fill={gold} opacity={0.85} />
        <circle cx={176} cy={420} r={13} fill="none" stroke={gold} strokeWidth={3.5} />
        <circle cx={176} cy={405} r={4} fill={gold} />
      </g>
    </svg>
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
