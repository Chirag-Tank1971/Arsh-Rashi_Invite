"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/invite";

/** How far through the scroll's track (0–1) the seal is off and the unrolling begins … */
const UNTIE_AT = 0.03;
/** … and where it is fully open, the rest of the track left for reading it */
const OPEN_AT = 0.85;
/** The scroll follows the page's scrolling a little behind, easing after it, so even a quick
 *  flick unrolls it slowly and smoothly: the time (ms) it takes to close most of the way */
const EASE_MS = 320;
/** A tap on the seal glides the page to the open scroll over this long (ms) … */
const GLIDE_MS = 2800;
/** … and one on "scroll down" glides it on to the next section over this long */
const NEXT_MS = 1600;

/* In the painting's pixels (1080 wide; see "hero scroll" in globals.css): */
const PAINT_W = 1080;
/** the paper shows between the top roller's lower edge (this row when open, this far further
 *  down while closed) … */
const TOP_EDGE = 385;
const TOP_RUN = 785;
/** … and the bottom roller's upper edge (this row when open, this far further up while closed) */
const BOTTOM_EDGE = 1962;
const BOTTOM_RUN = 792;
/** the top of the writing's box (.scroll-text) */
const TEXT_TOP = 489;
/** a line has fully come up once a roller is this far past its middle */
const LINE_IN = 90;
/** the "scroll down" hint fades in over the last of the opening, from this far open */
const MORE_FROM = 0.94;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Unrolls the hero scroll with the page's scrolling, and works its wax seal.
 *
 * The scroll's section is a tall track with the scroll pinned in it (see .hero-scroll in
 * globals.css). How far through the track you are becomes --roll on .scroll (0 sealed, 1 open),
 * eased so it follows the page smoothly: the two rollers part from the middle, the top one
 * rising and the bottom one dropping, forwards and backwards, and each line of the writing comes
 * up (--in on it, 0–1) as they uncover it; as it finishes opening, a "scroll down" button fades
 * in at the bottom right (.hs-more). The seal lifts off as you begin, and settles back if
 * you scroll up to the closed scroll. Tapping the seal glides the page slowly to where the scroll
 * is fully open, and tapping "scroll down" glides it on to the next section (any touch, wheel or
 * key stops a glide).
 * With reduced motion the scroll is simply shown open (CSS), the seal is not shown, and "scroll
 * down" is always there and jumps.
 */
export default function ScrollRibbon() {
  const [untied, setUntied] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  /** stops a glide begun by a tap, if one is running */
  const stopGlide = useRef<(() => void) | null>(null);

  useEffect(() => {
    const scroll = button.current?.closest<HTMLElement>(".scroll");
    const track = scroll?.closest<HTMLElement>(".hero-scroll");
    if (!scroll || !track) return;
    if (prefersReducedMotion()) return; // shown open by the CSS, the seal hidden
    // the hint under the closed scroll, faded out as it opens, and the button under the open
    // scroll, faded in as it finishes opening (and only there to tap or tab to while it shows)
    const words = track.querySelector<HTMLElement>(".hs-words");
    const more = moreButton.current;
    // the lines of the writing, and the painting row of each one's middle
    const lines = Array.from(scroll.querySelectorAll<HTMLElement>(".scroll-text .st"));
    let mids: number[] = [];
    const lineIn: number[] = [];

    /** Where the lines sit (their box is .scroll-text, their offsetParent) */
    const measure = () => {
      const u = scroll.clientWidth / PAINT_W;
      if (!u) return;
      mids = lines.map((el) => TEXT_TOP + (el.offsetTop + el.offsetHeight / 2) / u);
    };
    /** Draws the scroll this far open */
    const apply = (roll: number) => {
      scroll.style.setProperty("--roll", roll.toFixed(4));
      if (words) words.style.opacity = Math.max(0, 1 - roll * 5).toFixed(3);
      if (more) {
        const o = clamp01((roll - MORE_FROM) / (1 - MORE_FROM));
        more.style.opacity = o.toFixed(3);
        more.toggleAttribute("data-on", o > 0);
      }
      // each line comes up as the parting rollers uncover it (all of them once it is open)
      const top = TOP_EDGE + TOP_RUN * (1 - roll);
      const bottom = BOTTOM_EDGE - BOTTOM_RUN * (1 - roll);
      lines.forEach((el, i) => {
        const room = Math.min(mids[i] - top, bottom - mids[i]);
        const v = roll >= 1 ? 1 : Math.round(clamp01(room / LINE_IN) * 100) / 100;
        if (lineIn[i] !== v) {
          lineIn[i] = v;
          el.style.setProperty("--in", String(v));
        }
      });
    };

    let target = 0; // how far open the page's place in the track asks for …
    let shown = -1; // … and how far it is drawn, easing after it (-1: not yet)
    let frame = 0;
    let lastTime = 0;
    const tick = (time: number) => {
      frame = 0;
      const dt = lastTime ? Math.min(100, time - lastTime) : 16;
      lastTime = time;
      let roll = shown < 0 ? target : shown + (target - shown) * (1 - Math.exp(-dt / EASE_MS));
      if (Math.abs(target - roll) < 0.0005) roll = target;
      if (roll !== shown) {
        shown = roll;
        apply(roll);
      }
      if (roll !== target) frame = requestAnimationFrame(tick);
      else lastTime = 0;
    };
    const onScroll = () => {
      const r = track.getBoundingClientRect();
      const run = r.height - window.innerHeight; // the distance the scroll stays pinned for
      const p = run > 0 ? clamp01(-r.top / run) : 1;
      target = clamp01((p - UNTIE_AT) / (OPEN_AT - UNTIE_AT));
      setUntied(p > UNTIE_AT * 0.5);
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const remeasure = () => {
      measure();
      if (shown >= 0) apply(shown);
      onScroll();
    };
    measure();
    onScroll();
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
      stopGlide.current?.();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  /** A tap on the seal: glide the page, slowly, to where the scroll lies fully open */
  function open() {
    const track = button.current?.closest<HTMLElement>(".hero-scroll");
    if (!track) return;
    const run = track.offsetHeight - window.innerHeight;
    glide(window.scrollY + track.getBoundingClientRect().top + run * OPEN_AT, GLIDE_MS);
  }

  /** A tap on "scroll down": glide the page on to the top of the next section after the scroll's */
  function next() {
    const track = button.current?.closest<HTMLElement>(".hero-scroll");
    if (!track) return;
    let el = track.nextElementSibling;
    while (el && el.tagName !== "SECTION") el = el.nextElementSibling;
    const box = (el ?? track).getBoundingClientRect();
    const to = window.scrollY + (el ? box.top : box.bottom); // (no section after it: its end)
    if (prefersReducedMotion()) window.scrollTo({ top: to, behavior: "instant" });
    else glide(to, NEXT_MS);
  }

  /** Glides the page to `to` (px down it) over `ms`, easing in and out; the reader takes over at
   *  any touch, wheel or key */
  function glide(to: number, ms: number) {
    stopGlide.current?.();
    const from = window.scrollY;
    const start = performance.now();
    let id = 0;
    const done = new AbortController();
    const stop = () => {
      cancelAnimationFrame(id);
      done.abort();
      stopGlide.current = null;
    };
    const step = (time: number) => {
      const k = Math.min(1, (time - start) / ms);
      const e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; // ease in and out
      // (instant: each step is the glide; the page's smooth scrolling would fight it)
      window.scrollTo({ top: from + (to - from) * e, behavior: "instant" });
      if (k < 1) id = requestAnimationFrame(step);
      else stop();
    };
    // the reader takes over: any touch, wheel or key stops it
    for (const type of ["touchstart", "wheel", "keydown", "pointerdown"])
      window.addEventListener(type, stop, { passive: true, signal: done.signal });
    stopGlide.current = stop;
    id = requestAnimationFrame(step);
  }

  return (
    <>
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
          <Image src="/scroll/hs-seal-hibiscus.webp" width={240} height={207} alt="" sizes="30vw" loading="eager" fetchPriority="high" />
        </span>
      </button>

      {/* once it lies open, an arrow at the bottom right: on down to the next section */}
      <button ref={moreButton} type="button" className="hs-more" aria-label="Scroll down" onClick={next}>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4v16M5.5 13.5 12 20l6.5-6.5" />
        </svg>
      </button>
    </>
  );
}
