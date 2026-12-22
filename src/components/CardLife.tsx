import type { CardLife as Life } from "@/config/wedding";

/*
 * Small movements laid exactly over a card picture (image.life in wedding.ts): lanterns lifted
 * out of it swinging on their chains (over the wall they hid, painted in), trees swaying, the
 * painted stars twinkling, smoke rolling in low from the sides, petals drifting down. Plain
 * pictures and CSS, each moving only by transform and opacity, so they cost the page next to
 * nothing; they hold still off screen and with reduced motion. See "card life" in event-cards.css.
 */

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;
type Area = [number, number, number, number];

/** A swaying tree is cut into this many bands across, each moved a little further than the one
 *  below it, so it bends from its foot rather than sliding */
const BANDS = 24;
/** How far each part of a tree moves, from the top of its strip (0) to its foot (1): its crown
 *  the most, its foot not at all */
const BEND: [number, number][] = [[0, 0], [0.1, 0.7], [0.25, 1], [0.4, 0.9], [0.6, 0.55], [0.8, 0.45], [0.92, 0.2], [1, 0]];
function bend(t: number) {
  for (let i = 1; i < BEND.length; i++)
    if (t <= BEND[i][0]) {
      const [t0, a0] = BEND[i - 1], [t1, a1] = BEND[i];
      return a0 + ((a1 - a0) * (t - t0)) / (t1 - t0);
    }
  return 0;
}

// petals: across (%), fall time (s), start offset (s), sideways drift (% of width), size. Each
// value steps by its own irrational fraction, so the petals spread evenly over the width and
// through time without falling in clumps or rows; PETAL_COUNT sets how thick they fall.
const PETAL_COUNT = 32;
const step = (k: number, f: number) => (k * f) % 1;
const r2 = (v: number) => Math.round(v * 100) / 100;
const PETALS: [number, number, number, number, number][] = Array.from({ length: PETAL_COUNT }, (_, k) => {
  const dur = 11 + step(k, 0.7548777) * 6;
  return [
    r2(2 + step(k + 1, 0.618034) * 96),
    r2(dur),
    r2(-step(k, 0.5698403) * dur),
    r2(step(k, 0.4142136) * 24 - 12),
    r2(0.7 + step(k, 0.3247180) * 0.45),
  ];
});
// smoke, the same from each side (the right mirrored, a little behind): which wisp, its width
// (% of the picture), its foot (% up the band, below 0 sinks it past the bottom), then for the
// puffs that roll in: start offset (s), time (s), how far in it rolls (% of the picture). The
// first is the bank at the side the rest roll out of: it only drifts a little and breathes.
const SMOKE_BANK: [number, number, number] = [0, 60, -12];
const SMOKE: [number, number, number, number, number, number][] = [
  [1, 64, -4, 0, 12, 30],
  [2, 52, 12, -4, 12, 36],
  [0, 58, 2, -8, 12, 26],
];

const box = ([x, y, w, h]: Area) => ({ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });

export default function CardLife({ life }: { life: Life }) {
  return (
    <div className="picture-life" aria-hidden="true">
      {life.wall && <span className="lf-wall" style={{ ...box(life.wall.area), backgroundImage: `url(${life.wall.src})` }} />}

      {life.swing?.map((l, i) => (
        <span
          key={`w${i}`}
          className="lf-swing"
          style={{
            ...box(l.area), backgroundImage: `url(${l.src})`,
            "--ox": `${l.pivot[0]}%`, "--oy": `${l.pivot[1]}%`, "--deg": `${l.deg}deg`,
            "--dur": `${l.dur}s`, "--dl": `${-i * 1.3}s`,
          } as Vars}
        />
      ))}

      {life.sway?.map((t, i) => (
        // its amplitude in % of its own strip's width (the bands measure in it)
        <span key={`s${i}`} className="lf-sway" style={{ ...box(t.area), "--amp": (t.amp / t.area[2]) * 100, "--dur": `${t.dur}s` } as Vars}>
          {Array.from({ length: BANDS }, (_, k) => (
            <i
              key={k}
              style={{
                backgroundImage: `url(${t.src})`, "--k": k, "--n": BANDS,
                "--a": bend((k + 0.5) / BANDS).toFixed(3),
                "--dl": `${(-k * 0.05).toFixed(2)}s`, // (its crown a moment behind its foot)
              } as Vars}
            />
          ))}
        </span>
      ))}

      {life.stars?.map(([x, y, size], i) => (
        <i
          key={`t${i}`}
          className="lf-star"
          style={{
            left: `${x}%`, top: `${y}%`, width: `${size * 1.8}%`,
            "--dur": `${(2.6 + ((i * 37) % 19) / 10).toFixed(1)}s`, "--dl": `${(-((i * 53) % 31) / 10).toFixed(1)}s`,
          } as Vars}
        />
      ))}

      {life.smoke && (
        <span
          className="lf-smoke"
          style={{
            top: `${life.smoke.band[0]}%`, height: `${life.smoke.band[1] - life.smoke.band[0]}%`,
            opacity: life.smoke.thick ?? 1, "--smoke": `url(${life.smoke.src})`,
          } as Vars}
        >
          {(["l", "r"] as const).flatMap((side) => {
            const lag = side === "r" ? -2 : 0;
            const [bv, bw, bb] = SMOKE_BANK;
            return [
              <i
                key={`${side}b`}
                className={`lf-smoke-${side} lf-smoke-bank`}
                style={{ bottom: `${bb}%`, "--v": bv, "--w": bw, "--dl": `${lag * 1.5}s` } as Vars}
              />,
              ...SMOKE.map(([v, w, b, dl, dur, run], k) => (
                <i
                  key={`${side}${k}`}
                  className={`lf-smoke-${side}`}
                  style={{ bottom: `${b}%`, "--v": v, "--w": w, "--dl": `${dl + lag}s`, "--dur": `${dur}s`, "--run": run } as Vars}
                />
              )),
            ];
          })}
        </span>
      )}

      {life.petals && (
        <span className="lf-petals" style={{ "--petal": life.petals } as Vars}>
          {PETALS.map(([x, dur, dl, dx, size], k) => (
            <i key={k} style={{ left: `${x}%`, "--dur": `${dur}s`, "--dl": `${dl}s`, "--dx": dx, "--sz": size } as Vars} />
          ))}
        </span>
      )}
    </div>
  );
}
