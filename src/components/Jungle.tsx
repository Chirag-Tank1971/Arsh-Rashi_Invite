"use client";

import { useState } from "react";
import { emit, prefersReducedMotion } from "@/lib/invite";

/**
 * The opening: the first screen is behind a wall of jungle — trees, hanging vines and big leaves
 * close to the eye (drawn by scripts/gen-jungle.mjs, rendered to public/jungle by
 * scripts/raster-jungle.mjs). One tap parts it: the
 * near leaves sweep away past the eye, the vines and trees draw back to the edges and stay there,
 * framing the names. The tap is also what opens the invitation: html[data-opened] (scrolling
 * unlocks, the names are written in) and the "open" event (music, sounds).
 * See "opening: the jungle parts" in globals.css.
 */
const LAYERS = ["back", "vines", "front"] as const;

export default function Jungle() {
  const [state, setState] = useState<"shut" | "parting" | "open">("shut");

  function part() {
    if (state !== "shut") return;
    setState("parting");
    document.documentElement.dataset.opened = "true";
    emit("open");
    setTimeout(() => setState("open"), prefersReducedMotion() ? 50 : 3200);
  }

  return (
    <div className={`jungle${state === "shut" ? "" : " parted"}${state === "open" ? " done" : ""}`}>
      {LAYERS.map((layer) =>
        (["l", "r"] as const).map((side) => (
          // tall layers shown cropped (object-fit: cover) at any screen shape; already sized
          // for a phone's full height, so next/image's resizing would add nothing
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={layer + side}
            className={`jg jg-${layer} jg-${side}`}
            src={`/jungle/${layer}-${side}.webp`}
            width={660}
            height={1760}
            alt=""
            aria-hidden="true"
            decoding="async"
            fetchPriority={layer === "front" ? "high" : "auto"}
          />
        )),
      )}
      {state === "shut" && (
        <button type="button" className="jg-tap" onClick={part} aria-label="Open the invitation">
          <span className="jg-hint" aria-hidden="true">
            Tap to enter
          </span>
        </button>
      )}
    </div>
  );
}
