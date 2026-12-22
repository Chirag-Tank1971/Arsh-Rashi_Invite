import Image from "next/image";
import type { ScrollText } from "@/config/wedding";
import Flourish from "./Flourish";
import ScrollRibbon from "./ScrollRibbon";
import TurkishDecor, { TurkishArch } from "./TurkishDecor";

// two lanterns inside the arch, either side of the title: [x %, chain, size, delay s, sway s]
const LAMPS: [number, string, number, number, number][] = [
  [17, "9svh", 0.9, 1.6, 4.4],
  [83, "13svh", 0.9, 1.8, 4.9],
];

/**
 * The scroll, beneath the opening (Jungle.tsx): the invitation written on it as real text. Its
 * section is a tall track and the scroll stays pinned in the middle of the screen while you
 * scroll through it; the scrolling itself unrolls it (ScrollRibbon sets --roll from how far
 * through the track you are). It starts closed: the two rollers lie together in the middle, tied
 * with a ribbon under a wax seal. As you scroll the ribbon slips off, the rollers part and the
 * sheet opens between them, uncovering the writing; scroll back up and it rolls closed again.
 * See "hero scroll" in globals.css.
 */
export default function HeroScroll({
  text: t,
  monogram,
}: {
  text: ScrollText;
  /** Read out for the monogram drawn at the top */
  monogram: string;
}) {
  const sizes = "(max-width: 36rem) 100vw, 56svh";
  return (
    <div className="hs-stage">
      {/* behind the scroll: a gold arch with two lanterns; over the closed scroll a title, under
          it a hint, both fading as it opens (ScrollRibbon) */}
      <div className="hs-decor" aria-hidden="true">
        <TurkishArch id="hs" className="hs-arch" />
        <TurkishDecor id="hsl" lamps={LAMPS} />
        <div className="hs-words">
          <p className="hs-title">
            <span className="script foil">An Invitation</span>
            <Flourish id="hs" className="hs-flourish" />
          </p>
          <p className="hs-hint">
            Scroll to unroll
            <span />
          </p>
        </div>
      </div>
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

        {/* the writing, uncovered with the sheet as it opens */}
        <div className="scroll-text">
          <div className="scroll-lines">
            <span className="st st-mono" role="img" aria-label={monogram} />
            <p className="st-deva" lang="sa">
              {t.invocation.map((line, i) => (
                <span key={i} className="st">
                  {line}
                </span>
              ))}
            </p>
            <p className="st st-gap">{t.blessingsOf}</p>
            <p className="st">{t.elders}</p>
            <p className="st st-hi">{t.hosts}</p>
            <p className="st">{t.request}</p>
            <p className="st st-hi st-big">{t.occasion}</p>
            <p className="st">{t.relation}</p>
            <p className="st st-name script">{t.bride}</p>
            <p className="st">{t.joiner}</p>
            <p className="st st-name script">{t.groom}</p>
            <p className="st">{t.groomParents}</p>
            <p className="st st-gap st-tag">{t.hashtag}</p>
          </div>
        </div>

        {/* the ribbon and wax seal over the closed scroll; it also drives the unrolling */}
        <ScrollRibbon />
      </div>
    </div>
  );
}
