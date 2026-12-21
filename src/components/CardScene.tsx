import type { CardScene as Scene } from "@/config/wedding";

/*
 * The painting at the foot of a card picture, as a layer of its own so it can move:
 * it bleeds in like watercolour when it scrolls into view (ScrollFx: data-paint), drifts a
 * little against the text as you scroll (--p), and carries the living details: parts of the
 * painting that move (water that flows, flowers that sway, boats lifted out of the water that
 * float along) and small things laid over it (lights, rising bubbles/embers/steam, petals).
 * Only shown once ScrollFx is running; without it the picture simply shows as painted.
 * See "card scenes" in event-cards.css.
 */

// petals: across position (%), fall time (s), start offset (s), sideways drift (% of width), size
const PETALS: [number, number, number, number, number][] = [
  [8, 9, 0, 12, 1], [24, 11, -4, -8, .8], [41, 8.5, -6.5, 10, 1.1], [58, 10, -2, -12, .9],
  [73, 9.5, -7.5, 8, 1], [88, 12, -3.5, -10, .85], [33, 10.5, -9, 6, .7],
];
// rising dots: across position (%), time (s), start offset (s), sway
const DOTS: [number, number, number, number][] = [
  [12, 2.2, 0, 6], [30, 1.8, -.7, -8], [48, 2.5, -1.4, 5], [64, 2, -.3, -6], [80, 2.3, -1.1, 7], [40, 1.9, -1.7, -4],
];

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

// two drifting ripple patterns (one each way) push the water about; the sway filter bends the
// painting one way and back. SMIL runs them, since CSS cannot animate a filter's inner values.
const spline = { calcMode: "spline", keyTimes: "0;.5;1", keySplines: ".45 0 .55 1;.45 0 .55 1", repeatCount: "indefinite" } as const;
function Filters({ uid, flow, sway }: { uid: string; flow: boolean; sway: boolean }) {
  return (
    <svg className="sc-filters" width="0" height="0" aria-hidden="true">
      {flow && (
        <filter id={`flow-${uid}`} x="-60%" y="-20%" width="220%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves="2" seed="4" result="n" />
          <feOffset in="n" result="n1">
            <animate attributeName="dx" values="0;-48;0" dur="8s" {...spline} />
          </feOffset>
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.14" numOctaves="1" seed="9" result="m" />
          <feOffset in="m" result="m1">
            <animate attributeName="dx" values="0;40;0" dur="6.4s" {...spline} />
          </feOffset>
          <feComposite in="n1" in2="m1" operator="arithmetic" k2=".5" k3=".5" result="d" />
          <feDisplacementMap in="SourceGraphic" in2="d" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      )}
      {sway && (
        <filter id={`sway-${uid}`} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="11" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G">
            <animate attributeName="scale" values="-9;9;-9" dur="5.5s" {...spline} />
          </feDisplacementMap>
        </filter>
      )}
    </svg>
  );
}

export default function CardScene({ scene: s, uid }: { scene: Scene; uid: string }) {
  // positions inside the painting layer, which runs from s.top to the foot of the picture
  const yn = (v: number) => ((v - s.top) / (100 - s.top)) * 100;
  const y = (v: number) => `${yn(v)}%`;
  const h = (v: number) => `${(v / (100 - s.top)) * 100}%`;
  // a piece of the painting, in its place: --x and --ty line its background up with the picture
  const piece = ([x, top, w, ht]: [number, number, number, number]) =>
    ({ left: `${x}%`, top: y(top), width: `${w}%`, height: h(ht), "--x": x, "--ty": yn(top) }) as Vars;

  return (
    <div className="picture-scene" aria-hidden="true">
      <Filters uid={uid} flow={!!s.flow?.length} sway={!!s.sway?.length} />
      <div className="scene-paint">
        {s.flow?.map((f, i) => (
          <span
            key={`f${i}`}
            className={`sc-copy${f.src ? " sc-own" : ""}`}
            style={{
              ...piece(f.area),
              filter: `url(#flow-${uid})`,
              clipPath: f.clip,
              ...(f.src ? { backgroundImage: `url(${f.src})` } : {}),
            }}
          />
        ))}
        {s.sway?.map((area, i) => (
          <span key={`s${i}`} className="sc-copy sc-sway" style={{ ...piece(area), filter: `url(#sway-${uid})` }} />
        ))}
        {s.boats?.map((b, i) => (
          <span
            key={`b${i}`}
            className="sc-boat"
            style={{ ...piece(b.area), backgroundImage: `url(${b.src})`, "--drift": b.drift, "--dur": `${b.dur}s`, "--i": i } as Vars}
          />
        ))}
        {s.water?.map(([x, top, w, ht], i) => (
          <span key={`w${i}`} className="sc-water" style={{ left: `${x}%`, top: y(top), width: `${w}%`, height: h(ht) }} />
        ))}
        {s.lights?.map(([x, top, size, kind], i) => (
          <span
            key={`l${i}`}
            className={`sc-light sc-k-${kind}`}
            style={{ left: `${x}%`, top: y(top), width: `${size}%`, "--i": i } as Vars}
          />
        ))}
        {s.rise?.map(([x, top, w, ht, kind], i) => (
          <span key={`r${i}`} className={`sc-rise sc-k-${kind}`} style={{ left: `${x}%`, top: y(top), width: `${w}%`, height: h(ht) }}>
            {DOTS.slice(0, kind === "steam" ? 3 : 6).map(([dx, dur, dl, sway], k) => (
              <i key={k} style={{ left: `${dx}%`, "--dur": `${dur * (kind === "steam" ? 2 : 1)}s`, "--dl": `${dl * (kind === "steam" ? 2 : 1)}s`, "--sway": sway } as Vars} />
            ))}
          </span>
        ))}
        {s.petals && (
          <span className="sc-petals" style={{ "--petal": s.petals } as Vars}>
            {PETALS.map(([x, dur, dl, dx, size], k) => (
              <i key={k} style={{ left: `${x}%`, "--dur": `${dur}s`, "--dl": `${dl}s`, "--dx": dx, "--sz": size } as Vars} />
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
