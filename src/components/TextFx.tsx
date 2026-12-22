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

/** Lines that are written in, left to right, like wet ink (\n separates the lines). */
export function InkLines({ text }: { text: string }) {
  return text.split("\n").map((line, i) => (
    <span key={i} className="fx-ink" style={{ "--i": i } as React.CSSProperties}>
      {line}
    </span>
  ));
}
