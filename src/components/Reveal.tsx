"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/invite";

/** What emerges on scroll. The hero is left out: its names have their own ink animation. */
const TARGETS = [
  ".invitation > *",
  ".countdown-scene > :not(.countdown)",
  ".countdown-card",
  ".picture-frame",
  ".card-body > :not(.card-info)",
  ".card-info > div",
  ".card .deco",
  ".card-stage > svg",
  ".picture-actions",
  ".gallery > *",
  ".rsvp > *",
  ".closing > .closing-logo",
  ".closing > .closing-flourish",
  ".closing > p",
  ".seam-figure",
].join(",");

/**
 * Fades and lifts each piece of the invite into view as it scrolls in, the way the
 * reference invite does (opacity + a short rise, eased). Pieces that arrive together
 * are staggered so a section unfolds instead of appearing all at once.
 * Content is only hidden once this runs, so nothing is lost without JavaScript.
 */
export default function Reveal() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = document.documentElement;
    const items = Array.from(document.querySelectorAll<HTMLElement>(TARGETS));
    items.forEach((el) => el.setAttribute("data-reveal", ""));
    root.setAttribute("data-reveal-ready", "");

    const io = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.style.setProperty("--reveal-delay", `${Math.min(n++ * 110, 660)}ms`);
          el.setAttribute("data-shown", "");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    items.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      root.removeAttribute("data-reveal-ready");
    };
  }, []);

  return null;
}
