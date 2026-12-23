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
