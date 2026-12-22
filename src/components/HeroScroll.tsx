import Image from "next/image";
import type { ScrollText } from "@/config/wedding";
import ScrollPen from "./ScrollPen";
import ScrollRibbon from "./ScrollRibbon";

/**
 * The scroll, beneath the opening (Jungle.tsx): the invitation written on it as real text. It
 * waits closed: the two rollers of a closed scroll lie together in the middle, tied with a ribbon
 * under a wax seal (ScrollRibbon). Once the invitation is open and the scroll is in view the
 * ribbon slips off (.scroll[data-unrolled]): the rollers part, the sheet opens between them, and
 * a quill writes the lines in (ScrollPen). See "hero scroll" in globals.css.
 */
export default function HeroScroll({
  text: t,
  monogram,
}: {
  text: ScrollText;
  /** Read out for the monogram drawn at the top */
  monogram: string;
}) {
  // --d: the line's place in the order it appears (used without the quill)
  const d = (n: number) => ({ "--d": n }) as React.CSSProperties;
  const sizes = "(max-width: 36rem) 100vw, 56svh";
  return (
    <div className="scroll">
      {/* the paper sheet (lifted out of the garden painting), opening between the parting rollers */}
      <div className="hs-sheet" aria-hidden="true">
        <Image src="/scroll/hs-sheet.webp" width={712} height={1022} alt="" sizes={sizes} />
      </div>
      {/* the closed scroll's rollers */}
      <div className="hs-roll hs-roll-top" aria-hidden="true">
        <Image src="/scroll/hs-roll-top.webp" width={820} height={100} alt="" sizes={sizes} />
      </div>
      <div className="hs-roll hs-roll-bottom" aria-hidden="true">
        <Image src="/scroll/hs-roll-bottom.webp" width={820} height={105} alt="" sizes={sizes} />
      </div>

      <div className="scroll-text">
        <span className="st st-mono st-rise" style={d(0)} role="img" aria-label={monogram} />
        <p className="st-deva" lang="sa">
          {t.invocation.map((line, i) => (
            <span key={i} className="st st-rise" style={d(1 + i)}>
              {line}
            </span>
          ))}
        </p>
        <p className="st st-fade st-gap" style={d(4)}>{t.blessingsOf}</p>
        <p className="st st-fade" style={d(4.6)}>{t.elders}</p>
        <p className="st st-rise st-hi st-glint" style={d(5.6)}>{t.hosts}</p>
        <p className="st st-fade" style={d(6.4)}>{t.request}</p>
        <p className="st st-rise st-hi st-big st-glint" style={d(7.2)}>{t.occasion}</p>
        <p className="st st-fade" style={d(8)}>{t.relation}</p>
        <p className="st st-ink st-name script" style={d(8.8)}>{t.bride}</p>
        <p className="st st-fade" style={d(11)}>{t.joiner}</p>
        <p className="st st-ink st-name script" style={d(11.6)}>{t.groom}</p>
        <p className="st st-fade" style={d(13.8)}>{t.groomParents}</p>
        <p className="st st-fade st-gap st-tag" style={d(14.8)}>{t.hashtag}</p>
        {/* once open, a quill writes these lines in, one after another */}
        <ScrollPen />
      </div>

      {/* the ribbon and wax seal over the closed scroll: tapping them opens the invitation */}
      <ScrollRibbon />
    </div>
  );
}
