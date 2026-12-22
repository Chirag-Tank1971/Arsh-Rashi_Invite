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
  // Sections well off screen get data-idle, which pauses their looping animations (palace
  // windows, bulbs, rays, lanterns, flames...). Many of those repaint filtered SVGs on every
  // frame, and together they made the page stutter wherever you were, e.g. while scratching.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.toggleAttribute("data-idle", !e.isIntersecting);
      },
      { rootMargin: "25% 0px" },
    );
    document.querySelectorAll(".scene, .seam").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Function cards under a mouse: --mx / --my (0–1) follow the pointer, for the tilt and the glare
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let last: { el: HTMLElement; x: number; y: number } | null = null;
    const apply = () => {
      frame = 0;
      if (!last) return;
      const r = last.el.getBoundingClientRect();
      last.el.style.setProperty("--mx", ((last.x - r.left) / r.width).toFixed(3));
      last.el.style.setProperty("--my", ((last.y - r.top) / r.height).toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>(".picture-frame");
      if (!el) return;
      last = { el, x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(apply);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = document.documentElement;
    const seams = Array.from(document.querySelectorAll<HTMLElement>(".seam"));
    const pages = Array.from(document.querySelectorAll<HTMLElement>(".scene.card"));
    root.setAttribute("data-fx-ready", "");

    let frame = 0;
    // html[data-scrolling] while the page moves: the cards' costly filtered details (flowing
    // water, swaying flowers) pause, so scrolling and card turns stay smooth; they resume a
    // moment after the page comes to rest
    // Only when some card has such details: switching an attribute on the page root restyles
    // the whole page, twice per swipe, which is a hitch as each swipe starts.
    const costly = document.querySelector(".has-scene, .picture-glow") !== null;
    let still = 0;
    const moving = () => {
      if (!costly) return;
      if (!root.hasAttribute("data-scrolling")) root.setAttribute("data-scrolling", "");
      clearTimeout(still);
      still = window.setTimeout(() => root.removeAttribute("data-scrolling"), 200);
    };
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
        const drifts = el.classList.contains("has-scene");
        // nothing left to start here: its entrance has played and nothing on it follows the scroll
        if (!drifts && el.hasAttribute("data-paint") && el.hasAttribute("data-read") && el.hasAttribute("data-inview")) continue;
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) continue; // far away: leave it be
        // progress across the screen, for the painting's drift (0 entering, 1 leaving). Only on a
        // card with a drifting painting: --p is inherited, so writing it restyles the whole card.
        if (drifts) el.style.setProperty("--p", Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))).toFixed(3));
        if (r.top < vh * 0.7 && r.bottom > vh * 0.3) el.setAttribute("data-inview", "");
        // the card's text (the top half of the page) is on screen: write it in
        if (r.top < vh * 0.3 && r.bottom > vh * 0.6) el.setAttribute("data-read", "");
        // the painting at its foot (from ~60% down) is coming on screen: let it bleed in
        if (r.top + r.height * 0.62 < vh * 0.9) el.setAttribute("data-paint", "");
      }
    };
    const onScroll = () => {
      moving();
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(still);
      root.removeAttribute("data-scrolling");
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      root.removeAttribute("data-fx-ready");
    };
  }, []);

  return null;
}
