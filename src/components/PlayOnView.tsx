"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/invite";

/**
 * Plays a scene's entrance once it is well on screen. It arms the element (data-armed: the CSS
 * holds every piece in its starting place), then sets data-play when `threshold` of it is in
 * view, which starts the animations. Without JavaScript, or with reduced motion, the element is
 * never armed and simply shows as it is.
 */
export default function PlayOnView({ selector, threshold = 0.45 }: { selector: string; threshold?: number }) {
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el || prefersReducedMotion()) return;
    el.setAttribute("data-armed", "");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.setAttribute("data-play", "");
        io.disconnect();
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [selector, threshold]);
  return null;
}
