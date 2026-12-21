"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/invite";

/**
 * Momentum scrolling for mouse wheels: each notch eases the page toward where it is heading
 * instead of jumping. Only for a mouse or trackpad (phones keep their own native scrolling),
 * never with reduced motion, and the keyboard, scrollbar and links still work as normal.
 * Everything else that watches scrolling (ScrollFx, Reveal) still sees ordinary scroll events.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;

    const root = document.documentElement;
    let target = window.scrollY;
    let current = window.scrollY;
    let raf = 0;
    let last = 0;

    const max = () => root.scrollHeight - window.innerHeight;

    function frame(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // frame-rate independent easing: covers ~63% of the way every 1/9 s
      current += (target - current) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - current) < 0.5) current = target;
      window.scrollTo({ top: current, behavior: "instant" });
      raf = current === target ? 0 : requestAnimationFrame(frame);
    }

    function onWheel(e: WheelEvent) {
      if (e.ctrlKey || !root.hasAttribute("data-opened")) return; // pinch-zoom; doors still shut
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // sideways: e.g. the photo strip
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest("textarea, select, [data-native-scroll]")) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      if (!raf) current = window.scrollY; // pick up from wherever the page really is
      target = Math.max(0, Math.min(max(), target + e.deltaY * unit));
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    // keyboard, scrollbar, "Get directions" anchors, focus jumps: follow them, don't fight them
    function onScroll() {
      if (Math.abs(window.scrollY - current) < 2) return; // that was us
      cancelAnimationFrame(raf);
      raf = 0;
      target = current = window.scrollY;
    }

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return null;
}
