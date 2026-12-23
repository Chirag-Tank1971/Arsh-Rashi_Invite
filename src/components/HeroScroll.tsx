import Image from "next/image";
import type { ScrollText } from "@/config/wedding";
import { isPlaceholder } from "@/lib/invite";
import Flourish from "./Flourish";
import ScrollRibbon from "./ScrollRibbon";

/**
 * The first screen: the garden painting with its scroll (assets-source/scroll-v3), filling the
 * screen, and the invitation written on the scroll's paper as real text. Its section is a tall
 * track and the painting stays pinned while you scroll through it; the scrolling itself unrolls
 * the scroll (ScrollRibbon sets --roll from how far through the track you are).
 * It starts closed in the middle of the screen: the two rollers together, sealed with wax, with
 * a hint on the wall below. As you scroll the seal lifts off and the rollers part, the top one
 * rising and the bottom one dropping to their places, unrolling the paper and its writing from
 * the middle out; scroll back up and it rolls closed again. Once it lies open, a button on the
 * fence below takes you on down to the next section. See "hero scroll" in globals.css.
 */
export default function HeroScroll({ text: t }: { text: ScrollText }) {
  return (
    <div className="hs-stage">
      <div className="scroll">
        {/* the painting, in layers (scripts/scroll-layers.cjs): the garden … */}
        <Image
          className="hs-paint"
          src="/scroll/hs-garden.webp"
          width={1080}
          height={2340}
          alt=""
          sizes="(min-aspect-ratio: 2/3) 47vh, 100vw"
          loading="eager"
          fetchPriority="high"
        />
        {/* … the paper, uncovered between the rollers as they part … */}
        <div className="hs-paper" aria-hidden="true">
          <Image src="/scroll/hs-paper.webp" width={845} height={1581} alt="" sizes="(min-aspect-ratio: 2/3) 37vh, 79vw" loading="eager" />
        </div>

        {/* on the wall under the closed scroll, a gold flourish and a hint, fading as it opens (ScrollRibbon) */}
        <div className="hs-words" aria-hidden="true">
          <div className="hs-hint">
            <Flourish id="hs" className="hs-flourish" />
            <p>TAP TO REVEAL</p>
            <span />
          </div>
        </div>

        {/* the writing, inside the paper's green frame, uncovered with the paper: each line its own
            element (.st), so each can come up as the roller passes it */}
        <div className="scroll-text">
          <div className="scroll-lines">
            <span className="st st-ganesh" role="img" aria-label="Shri Ganesh" />
            <div className="st-deva" lang="sa">
              {t.invocation.map((line, i) => (
                <p key={i} className="st">
                  {line}
                </p>
              ))}
            </div>
            <div className="st-hosts">
              <p className="st">{t.hosts}</p>
              {t.request.map((line, i) => (
                <p key={i} className="st">
                  {line}
                </p>
              ))}
              <p className="st">{t.occasion}</p>
              <p className="st">{t.relation}</p>
            </div>
            <p className="st st-name st-groom script">{t.groom}</p>
            <div className="st-elders">
              {t.elders.filter((line) => !isPlaceholder(line)).map((line, i) => (
                <p key={i} className="st">
                  {line}
                </p>
              ))}
            </div>
            <p className="st st-with">{t.joiner}</p>
            <p className="st st-name st-bride script">{t.bride}</p>
            <p className="st st-parents">{t.brideParents}</p>
            <p className="st st-tag">{t.hashtag}</p>
          </div>
        </div>

        {/* … and the two rollers, lying together across the middle while the scroll is closed */}
        <div className="hs-roller hs-roller-top" aria-hidden="true">
          <Image src="/scroll/hs-roller-top.webp" width={1000} height={131} alt="" sizes="(min-aspect-ratio: 2/3) 44vh, 93vw" loading="eager" />
        </div>
        <div className="hs-roller" aria-hidden="true">
          <Image src="/scroll/hs-roller.webp" width={1000} height={121} alt="" sizes="(min-aspect-ratio: 2/3) 44vh, 93vw" loading="eager" />
        </div>

        {/* the wax seal on the closed scroll, which also drives the opening, and the "scroll down"
            button on the fence below it once it lies open */}
        <ScrollRibbon />
      </div>
    </div>
  );
}
