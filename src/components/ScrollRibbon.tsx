"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/invite";

/** How far through the scroll's track (0–1) the ribbon is off and the unrolling begins … */
const UNTIE_AT = 0.04;
/** … and where it is fully open, the rest of the track left for reading it */
const OPEN_AT = 0.8;

/**
 * Unrolls the hero scroll with the page's scrolling, and works its ribbon and wax seal.
 *
 * The scroll's section is a tall track with the scroll pinned in it (see .hero-scroll in
 * globals.css). How far through the track you are becomes --roll on .scroll (0 closed, 1 open):
 * the rollers part and the sheet and its writing open with it, forwards and backwards. The
 * ribbon slips off as you begin, and ties itself back if you scroll up to the closed scroll.
 * Tapping the ribbon glides the page to where the scroll is fully open.
 * With reduced motion the scroll is simply shown open (CSS), and the ribbon is not shown.
 */
export default function ScrollRibbon() {
  const [untied, setUntied] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const scroll = button.current?.closest<HTMLElement>(".scroll");
    const track = scroll?.closest<HTMLElement>(".hero-scroll");
    if (!scroll || !track) return;
    if (prefersReducedMotion()) return; // shown open by the CSS, the ribbon hidden
    // the title over the closed scroll and the hint under it, faded out as it opens
    const words = track.querySelector<HTMLElement>(".hs-words");

    let frame = 0;
    let last = -1;
    const update = () => {
      frame = 0;
      const r = track.getBoundingClientRect();
      const run = r.height - window.innerHeight; // the distance the scroll stays pinned for
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 1;
      const roll = Math.min(1, Math.max(0, (p - UNTIE_AT) / (OPEN_AT - UNTIE_AT)));
      if (Math.abs(roll - last) > 0.0005) {
        last = roll;
        scroll.style.setProperty("--roll", roll.toFixed(4));
        if (words) words.style.opacity = Math.max(0, 1 - roll * 5).toFixed(3);
      }
      setUntied(p > UNTIE_AT * 0.5);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  /** A tap on the ribbon: glide to where the scroll lies fully open */
  function open() {
    const track = button.current?.closest<HTMLElement>(".hero-scroll");
    if (!track) return;
    const run = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: track.offsetTop + run * OPEN_AT, behavior: "smooth" });
  }

  return (
    <button
      ref={button}
      type="button"
      className={`hs-tie${untied ? " untied" : ""}`}
      aria-label="Open the scroll"
      tabIndex={untied ? -1 : 0}
      onClick={open}
    >
      <span className="hs-bow">
        <Image src="/scroll/hs-bow.webp" width={620} height={232} alt="" sizes="70vw" />
      </span>
      <span className="hs-seal">
        <Image src="/scroll/hs-seal.webp" width={240} height={207} alt="" sizes="30vw" />
      </span>
    </button>
  );
}
