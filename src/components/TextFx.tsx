import { Fragment } from "react";

/*
 * Text that animates in when its block is revealed (Reveal.tsx sets data-shown on it).
 * The text stays real text, split only into spans, so it reads and copies normally, and
 * without JavaScript or with reduced motion it simply shows (see "text effects" in globals.css).
 */

/** Splits text into words, each a span carrying its place in the sequence (--i). */
export function Words({ text, start = 0 }: { text: string; start?: number }) {
  return text.split(/(\s+)/).map((part, k) =>
    /^\s+$/.test(part) || !part ? (
      <Fragment key={k}>{part}</Fragment>
    ) : (
      <span key={k} className="fx-w" style={{ "--i": start + k / 2 } as React.CSSProperties}>
        {part}
      </span>
    ),
  );
}

/** Lines of words, counted on from line to line so the whole block plays as one sentence. */
export function LinesOfWords({ lines }: { lines: string[] }) {
  let n = 0;
  return lines.map((line, i) => {
    const start = n;
    n += line.split(/\s+/).filter(Boolean).length;
    return (
      <span key={i} className="fx-line">
        <Words text={line} start={start} />
      </span>
    );
  });
}

/**
 * A signature: each line is drawn stroke by stroke, as if by a pen, then the ink fills in
 * (\n separates the lines). SVG text, so it stays real text; see "signature" in globals.css.
 */
export function Signature({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <svg className="sig" viewBox={`0 0 600 ${lines.length * 118 + 34}`} role="img" aria-label={lines.join(" ")}>
      {lines.map((line, i) => (
        <text key={i} className="sig-line" x="300" y={108 + i * 118} textAnchor="middle" style={{ "--i": i } as React.CSSProperties}>
          {line}
        </text>
      ))}
    </svg>
  );
}

/** Lines that are written in, left to right, like wet ink (\n separates the lines). */
export function InkLines({ text }: { text: string }) {
  return text.split("\n").map((line, i) => (
    <span key={i} className="fx-ink" style={{ "--i": i } as React.CSSProperties}>
      {line}
    </span>
  ));
}
