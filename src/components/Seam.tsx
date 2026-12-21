import Image from "next/image";
import type { Seam as SeamArt } from "@/config/wedding";

/**
 * A painting that hangs across the join between two sections. It takes a little room
 * of its own in the flow and spills over the faded edges of the scenes on either side,
 * so the eye follows the garland, dupatta or smoke from one scene into the next.
 *
 * ScrollFx sets --p (0 → 1 as the seam crosses the screen) and data-active on .seam;
 * the parallax and each painting's scroll story are pure CSS on top of that.
 */
export default function Seam({ art }: { art?: SeamArt }) {
  if (!art) return null;
  const img = (className: string, src = art.src) => (
    <Image
      className={className}
      src={src}
      width={art.width}
      height={art.height}
      alt=""
      sizes="(max-width: 44rem) 100vw, 44rem"
    />
  );

  return (
    <div className="seam" data-fx={art.fx} aria-hidden="true">
      <div className="seam-figure" data-motion={art.motion}>
        {art.fx === "meet" && art.parts ? (
          <>
            {/* his open hand, then hers on top: they slide in from either side and clasp */}
            {img("seam-img meet-right", art.parts[1])}
            {img("seam-img meet-left", art.parts[0])}
          </>
        ) : (
          img("seam-img")
        )}
        {art.fx === "light" &&
          art.lights?.map(([x, y], i) => (
            <span
              key={i}
              className="seam-light"
              style={{ "--x": `${x}%`, "--y": `${y}%`, "--i": i } as React.CSSProperties}
            />
          ))}
      </div>
    </div>
  );
}
