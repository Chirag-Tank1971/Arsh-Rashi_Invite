"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/invite";

/**
 * Drives the scroll stories with one passive listener, throttled to animation frames:
 * - each .seam gets --p, its progress across the screen (0 entering at the bottom,
 *   1 leaving at the top), and data-active once it is a third of the way up;
 * - each event page (.scene.card) gets data-inview once it is well on screen, which
 *   starts its own entrance (spotlights, sun rays, havan fire, lantern glow).
 * Without this (reduced motion, or no JavaScript) everything simply shows its final state.
 */
export default function ScrollFx() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = document.documentElement;
    const seams = Array.from(document.querySelectorAll<HTMLElement>(".seam"));
    const pages = Array.from(document.querySelectorAll<HTMLElement>(".scene.card"));
    root.setAttribute("data-fx-ready", "");

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of seams) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > 2 * vh) continue; // far away: leave it be
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        el.style.setProperty("--p", p.toFixed(3));
        if (p > 0.33) el.setAttribute("data-active", "");
      }
      for (const el of pages) {
        if (el.hasAttribute("data-inview")) continue;
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.7 && r.bottom > vh * 0.3) el.setAttribute("data-inview", "");
      }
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
      root.removeAttribute("data-fx-ready");
    };
  }, []);

  return null;
}
