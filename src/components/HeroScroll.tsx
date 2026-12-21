import Image from "next/image";

/**
 * The printed invitation as an ancient scroll hanging by a cord from a nail. It waits
 * rolled up under the top rod and unrolls downwards once the doors open
 * (html[data-opened]); see "hero scroll" in globals.css. Pure CSS, so it needs no client code.
 */
export default function HeroScroll({
  card,
  charm,
}: {
  card: { src: string; width: number; height: number; alt: string };
  /** A small picture hung from the bottom rod (decorative: the card's alt already says it all) */
  charm?: { src: string; width: number; height: number };
}) {
  return (
    <div className="scroll" style={{ "--card-aspect": card.width / card.height } as React.CSSProperties}>
      <div className="scroll-sheet">
        <Image
          className="scroll-card"
          src={card.src}
          width={card.width}
          height={card.height}
          alt={card.alt}
          sizes="(max-width: 36rem) 84vw, 30rem"
          preload
        />
      </div>
      {/* the cord it hangs by: tied to both knobs of the top rod, looped over a nail */}
      <div className="scroll-hanger" aria-hidden="true">
        <svg viewBox="0 0 100 40" preserveAspectRatio="none">
          <path className="cord" d="M1 39 L50 3 L99 39" vectorEffect="non-scaling-stroke" />
          <path className="cord-twist" d="M1 39 L50 3 L99 39" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="scroll-ring" />
        <span className="scroll-nail" />
      </div>
      <div className="scroll-end scroll-top" aria-hidden="true">
        <span className="scroll-rod" />
        <span className="scroll-paper" />
      </div>
      <div className="scroll-end scroll-bottom" aria-hidden="true">
        <span className="scroll-rod" />
        <span className="scroll-paper" />
        <span className="scroll-tassel tassel-left" />
        <span className="scroll-tassel tassel-right" />
        {/* the #RAabta emblem hangs from the middle of the rod like a charm */}
        {charm && (
          <span className="scroll-charm">
            <Image src={charm.src} width={charm.width} height={charm.height} alt="" sizes="6rem" loading="eager" />
          </span>
        )}
      </div>
    </div>
  );
}
