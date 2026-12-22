"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/invite";

/** How far through the scroll's track (0–1) the seal is off and the unrolling begins … */
const UNTIE_AT = 0.04;
/** … and where it is fully open, the rest of the track left for reading it */
const OPEN_AT = 0.8;

/* In the painting's pixels (1080 wide; see "hero scroll" in globals.css): */
const PAINT_W = 1080;
/** the bottom roller's top: against the top roller while closed, then this far down when open */
const ROLLER_CLOSED = 386;
const ROLLER_RUN = 1576;
/** the top of the writing's box (.scroll-text) */
const TEXT_TOP = 489;
/** a line has fully come up once the roller is this far past its middle */
const LINE_IN = 90;

/**
 * Unrolls the hero scroll with the page's scrolling, and works its wax seal.
 *
 * The scroll's section is a tall track with the scroll pinned in it (see .hero-scroll in
 * globals.css). How far through the track you are becomes --roll on .scroll (0 sealed, 1 open):
 * the bottom roller drops and the paper unrolls above it, forwards and backwards, and each line
 * of the writing comes up (--in on it, 0–1) as the roller passes it. The
 * seal lifts off as you begin, and settles back if you scroll up to the closed scroll.
 * Tapping the seal glides the page to where the scroll is fully open.
 * With reduced motion the scroll is simply shown open (CSS), and the seal is not shown.
 */
export default function ScrollRibbon() {
  const [untied, setUntied] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const scroll = button.current?.closest<HTMLElement>(".scroll");
    const track = scroll?.closest<HTMLElement>(".hero-scroll");
    if (!scroll || !track) return;
    if (prefersReducedMotion()) return; // shown open by the CSS, the seal hidden
    // the title over the closed scroll and the hint under it, faded out as it opens
    const words = track.querySelector<HTMLElement>(".hs-words");
    // the lines of the writing, and the painting row of each one's middle
    const lines = Array.from(scroll.querySelectorAll<HTMLElement>(".scroll-text .st"));
    let mids: number[] = [];
    const shown: number[] = [];

    let frame = 0;
    let last = -1;
    /** Where the lines sit (their box is .scroll-text, their offsetParent) */
    const measure = () => {
      const u = scroll.clientWidth / PAINT_W;
      if (!u) return;
      mids = lines.map((el) => TEXT_TOP + (el.offsetTop + el.offsetHeight / 2) / u);
      last = -1; // apply again
    };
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
        // each line comes up as the dropping roller uncovers it (all of them once it is open)
        const at = ROLLER_CLOSED + ROLLER_RUN * roll;
        lines.forEach((el, i) => {
          const v = roll >= 1 ? 1 : Math.round(Math.min(1, Math.max(0, (at - mids[i]) / LINE_IN)) * 100) / 100;
          if (shown[i] !== v) {
            shown[i] = v;
            el.style.setProperty("--in", String(v));
          }
        });
      }
      setUntied(p > UNTIE_AT * 0.5);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const remeasure = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    // the lines move when the painting is resized, and when the fonts arrive
    const ro = new ResizeObserver(remeasure);
    ro.observe(scroll);
    let alive = true;
    document.fonts?.ready.then(() => alive && remeasure());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      alive = false;
      ro.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  /** A tap on the seal: glide to where the scroll lies fully open */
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
      <span className="hs-seal">
        {/* the closed scroll is the first screen: its seal loads at once */}
        <Image src="/scroll/hs-seal.webp" width={240} height={207} alt="" sizes="30vw" loading="eager" fetchPriority="high" />
      </span>
    </button>
  );
}
