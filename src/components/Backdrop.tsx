"use client";

import { useEffect, useRef } from "react";

/* ---------- Sky: its shade follows the scene in the middle of the screen ---------- */

// A whitish theme: every sky is a soft ivory, warmer or cooler by a shade (the colours are in
// globals.css, ".sky[data-sky=…]"), so the page still shifts gently as you scroll.
//
// Only the sky's data-sky changes, and only when another scene takes the middle of the screen;
// the colours then change in CSS. Writing colour variables on the page root every frame, as
// before, made the browser restyle the whole page on every frame of scrolling.
function Sky() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sky = ref.current;
    if (!sky) return;
    let anchors: { top: number; bottom: number; sky: string }[] = [];
    let queued = false;

    const measure = () => {
      anchors = [...document.querySelectorAll<HTMLElement>(".scene")].map((s) => ({
        top: s.offsetTop,
        bottom: s.offsetTop + s.offsetHeight,
        sky: s.dataset.sky ?? "night",
      }));
    };
    const paint = () => {
      queued = false;
      const y = window.scrollY + window.innerHeight / 2;
      const at = anchors.find((a) => y >= a.top && y < a.bottom) ?? anchors[anchors.length - 1];
      if (at && sky.dataset.sky !== at.sky) sky.dataset.sky = at.sky;
    };
    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(paint);
      }
    };
    const onResize = () => {
      measure();
      paint();
    };
    const ro = new ResizeObserver(onResize); // fonts and images change section heights
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    onResize();
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return <div ref={ref} className="sky" aria-hidden="true" />;
}

/** The page's backdrop: the sky behind every scene */
export default function Backdrop() {
  return <Sky />;
}
