"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/invite";

/**
 * Drives the pages' scroll effects:
 * - sections well off screen get data-idle, which pauses their looping animations;
 * - a function card under a mouse gets --mx / --my, for its tilt and glare;
 * - each function card (.scene.card) gets data-read once its wording is on screen, which writes
 *   the wording in, line by line (html[data-fx-ready] says this is running).
 * Without this (reduced motion, or no JavaScript) everything simply shows its final state.
 */
export default function ScrollFx() {
  // Sections well off screen get data-idle, which pauses their looping animations (the cards'
  // lanterns, stars, smoke and petals, the sky lanterns), so the page never spends frames on
  // what cannot be seen.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.toggleAttribute("data-idle", !e.isIntersecting);
      },
      { rootMargin: "25% 0px" },
    );
    document.querySelectorAll(".scene").forEach((el) => io.observe(el));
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
    const pages = Array.from(document.querySelectorAll<HTMLElement>(".scene.card"));
    root.setAttribute("data-fx-ready", "");

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of pages) {
        if (el.hasAttribute("data-read")) continue; // its wording is written in already
        const r = el.getBoundingClientRect();
        // the card's wording is on screen: write it in
        if (r.top < vh * 0.3 && r.bottom > vh * 0.6) el.setAttribute("data-read", "");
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
