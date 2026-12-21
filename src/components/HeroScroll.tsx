import Image from "next/image";
import type { ScrollText } from "@/config/wedding";
import ScrollPen from "./ScrollPen";

/**
 * The painted hibiscus scroll hanging by a cord from a nail, with the invitation written
 * on it as real text. It waits rolled up and unrolls once the doors open (html[data-opened]);
 * then a quill writes the lines in, one after another (ScrollPen; without script, plain CSS
 * fades them in). See "hero scroll" in globals.css.
 *
 * The painting (assets-source/scroll-hibiscus.jpg, keyed and cropped to 880 × 1500) is the
 * sheet. The garland is painted over both rollers, so for the unrolling there are clean copies
 * of the rollers with it painted out: rolled up, only those two show, one under the other; the
 * bottom one rides down and the sheet opens behind it. Once open they fade, leaving the
 * painting as it was, garland over the rollers.
 */
export default function HeroScroll({
  text: t,
  monogram,
  charm,
}: {
  text: ScrollText;
  /** Read out for the monogram drawn at the top */
  monogram: string;
  /** A small picture hung from the bottom roller (decorative) */
  charm?: { src: string; width: number; height: number };
}) {
  // --d: the line's place in the order it appears
  const d = (n: number) => ({ "--d": n }) as React.CSSProperties;
  return (
    <div className="scroll">
      {/* the cord it hangs by: tied to both ends of the top roller, looped over a nail */}
      <div className="scroll-hanger" aria-hidden="true">
        <svg viewBox="0 0 100 40" preserveAspectRatio="none">
          <path className="cord" d="M1 39 L50 3 L99 39" vectorEffect="non-scaling-stroke" />
          <path className="cord-twist" d="M1 39 L50 3 L99 39" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="scroll-ring" />
        <span className="scroll-nail" />
      </div>

      <div className="scroll-sheet" aria-hidden="true">
        <Image src="/scroll/hib-full.webp" width={880} height={1500} alt="" sizes="(max-width: 36rem) 90vw, 28rem" preload />
      </div>
      <div className="scroll-roll-top" aria-hidden="true">
        <Image src="/scroll/hib-roll-top.webp" width={880} height={172} alt="" sizes="(max-width: 36rem) 90vw, 28rem" preload />
      </div>
      <div className="scroll-foot" aria-hidden="true">
        <Image className="scroll-roll" src="/scroll/hib-roll-bottom.webp" width={880} height={162} alt="" sizes="(max-width: 36rem) 90vw, 28rem" preload />
        {/* the #RAabta emblem hangs from the middle of the roller like a charm */}
        {charm && (
          <span className="scroll-charm">
            <Image src={charm.src} width={charm.width} height={charm.height} alt="" sizes="6rem" loading="eager" />
          </span>
        )}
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
        <p className="st st-rise st-hi st-glint st-gap" style={d(14.8)}>{t.date}</p>
        <p className="st st-fade" style={d(15.6)}>{t.time}</p>
        <p className="st st-fade st-gap st-small" style={d(16.4)}>{t.venueLabel}</p>
        <p className="st st-rise st-hi st-glint" style={d(17)}>{t.venue}</p>
        <p className="st st-fade" style={d(17.8)}>{t.address}</p>
        <p className="st st-fade st-gap st-tag" style={d(18.6)}>{t.hashtag}</p>
        {/* once unrolled, a quill writes these lines in, one after another */}
        <ScrollPen />
      </div>
    </div>
  );
}
