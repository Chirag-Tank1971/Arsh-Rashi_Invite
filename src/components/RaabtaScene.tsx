import PlayOnView from "@/components/PlayOnView";
import RiseText, { riseEnd } from "@/components/RiseText";

const WORDS_AT = 1.7; // s: when the first letter starts to rise, once the path has rolled out

/**
 * "#Raabta — From Hi to I Do": a watercolour of a Turkish palace at the end of a terracotta
 * path (public/raabta/*.webp, painted in layers by scripts/gen-raabta.mjs), with the words laid
 * down the path in perspective. As it comes on screen the trees slide in from the sides, the
 * palace rises from behind the water, the path rolls out from the gate towards you, and then the
 * words rise letter by letter. See ".raabta" in globals.css. (The section's aria-label carries the
 * words for screen readers.)
 */
export default function RaabtaScene({ tag, line }: { tag: string; line: string }) {
  const img = (name: string, className: string) => (
    // eslint-disable-next-line @next/next/no-img-element -- fixed-size painting layers, sized by their frame
    <img className={`rb-layer ${className}`} src={`/raabta/${name}.webp`} alt="" width={900} height={1949} loading="lazy" decoding="async" />
  );
  return (
    <div className="raabta-frame">
      <div className="raabta-paint">
        {img("base", "rb-base")}
        <div className="rb-palace">{img("palace", "")}</div>
        <span className="raabta-glow" aria-hidden="true" />
        {img("path", "rb-path")}
        <span className="rb-roll" aria-hidden="true" />
        {img("left", "rb-left")}
        {img("right", "rb-right")}
        <div className="raabta-words">
          <RiseText text={tag} className="raabta-tag" from={WORDS_AT} step={0.05} />
          <RiseText text={line} className="raabta-line" from={riseEnd(tag, WORDS_AT, 0.05) + 0.15} step={0.03} />
        </div>
      </div>
      <PlayOnView selector=".raabta-paint" />
    </div>
  );
}
