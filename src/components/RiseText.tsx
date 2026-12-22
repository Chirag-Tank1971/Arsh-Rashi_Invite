import type { CSSProperties } from "react";

/**
 * A line of text cut into letters that each rise into place from below the line, one after
 * another, starting `from` seconds after the enclosing [data-play] is set (see PlayOnView and
 * ".rb-ch" in globals.css). Hidden from screen readers: the caller gives the words another way.
 */
export default function RiseText({ text, className, from, step, as: Tag = "p" }: {
  text: string; className: string; from: number; step: number; as?: "p" | "span";
}) {
  return (
    <Tag className={`rise-line ${className}`} aria-hidden="true">
      {Array.from(text).map((ch, i) => (
        <span key={i} className="rb-ch" style={{ "--at": `${(from + i * step).toFixed(3)}s` } as CSSProperties}>
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </Tag>
  );
}

/** When the last letter of `text` has started to rise, so the next line can follow it */
export const riseEnd = (text: string, from: number, step: number) => from + Array.from(text).length * step;
