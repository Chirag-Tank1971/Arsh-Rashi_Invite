/**
 * Paper sky lanterns drifting up from the rooftops of the closing painting at the end of the invitation.
 * Smaller ones are further away, so they rise slower. Pure CSS ("sky lanterns" in globals.css);
 * like every looping animation here they pause while the section is off screen.
 */

// across (%), size, rise time (s), start offset (s), sideways drift (px)
const LANTERNS: [number, number, number, number, number][] = [
  [12, 1, 17, 0, 26], [28, 0.6, 24, -9, -14], [41, 1.25, 15, -4, 20], [56, 0.7, 22, -15, -18],
  [68, 1.05, 18, -11, 24], [82, 0.55, 26, -3, -12], [91, 0.85, 20, -7, -20], [20, 0.75, 21, -17, 16],
  [74, 0.5, 28, -21, 10],
];

export default function SkyLanterns() {
  return (
    <div className="lanterns" aria-hidden="true">
      {LANTERNS.map(([x, s, dur, dl, sw], i) => (
        <span
          key={i}
          className="sky-lantern"
          style={{ "--x": `${x}%`, "--s": s, "--dur": `${dur}s`, "--dl": `${dl}s`, "--sw": sw } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
