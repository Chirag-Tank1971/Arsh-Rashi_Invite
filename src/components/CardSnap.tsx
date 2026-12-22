"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/invite";

/**
 * Page-turning through the function cards: while a card fills the screen, one wheel notch, one
 * swipe or one arrow / Page key glides the page to the next card (or back to the one before),
 * like turning the pages of a printed invite. Before the first card and after the last the page
 * scrolls normally, so the countdown above and the closing below are read as before.
 *
 * Wheel events are caught before SmoothScroll's (capture phase) and only when a card turn
 * happens; otherwise SmoothScroll and the browser carry on as usual.
 */

const DURATION = 850; // ms for one card turn
const COOLDOWN = 380; // ms after a turn in which a trackpad's leftover momentum is swallowed

export default function CardSnap() {
  useEffect(() => {
    const root = document.documentElement;
    const instant = prefersReducedMotion();
    let raf = 0;
    let busyUntil = 0;

    /** Where each card sits when it fills the screen */
    const stops = () =>
      Array.from(document.querySelectorAll<HTMLElement>(".scene.card")).map(
        (el) => Math.round(el.getBoundingClientRect().top + window.scrollY),
      );

    /** The card to turn to from here, or null to let the page scroll on its own */
    const targetFor = (dir: 1 | -1): number | null => {
      const s = stops();
      if (!s.length || !root.hasAttribute("data-opened")) return null;
      const y = window.scrollY;
      const vh = window.innerHeight;
      // only from on (or just next to) the cards: not from deep in the countdown or the closing
      if (y < s[0] - vh * 0.5 || y > s[s.length - 1] + vh * 0.5) return null;
      if (dir > 0) return s.find((t) => t > y + 2) ?? null;
      return [...s].reverse().find((t) => t < y - 2) ?? null;
    };

    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    // Touch screens hand the glide to the browser's own smooth scroll, which runs off the page's
    // main thread, so a card that is just starting its video or its entrance can't make the turn
    // stutter. A mouse wheel keeps the eased glide below (its pace matches SmoothScroll's).
    const native = window.matchMedia("(pointer: coarse)").matches;

    const turnTo = (to: number) => {
      cancelAnimationFrame(raf);
      const from = window.scrollY;
      const max = root.scrollHeight - window.innerHeight;
      to = Math.min(to, max);
      busyUntil = performance.now() + (instant ? 0 : DURATION) + COOLDOWN;
      if (instant || native) {
        window.scrollTo({ top: to, behavior: instant ? "instant" : "smooth" });
        return;
      }
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION);
        window.scrollTo({ top: from + (to - from) * ease(t), behavior: "instant" });
        if (t < 1) raf = requestAnimationFrame(step);
        else raf = 0;
      };
      raf = requestAnimationFrame(step);
    };

    /** Try to turn a card; true when the gesture was used for it */
    const turn = (dir: 1 | -1) => {
      if (performance.now() < busyUntil) return true; // mid-turn: swallow, don't stack turns
      const to = targetFor(dir);
      if (to === null) return false;
      turnTo(to);
      return true;
    };

    // ---- mouse wheel and trackpad ----
    function onWheel(e: WheelEvent) {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || Math.abs(e.deltaY) < 1) return;
      if (turn(e.deltaY > 0 ? 1 : -1)) {
        e.preventDefault();
        e.stopImmediatePropagation(); // SmoothScroll leaves this one alone
      }
    }

    // ---- keyboard ----
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, button, [contenteditable]")) return;
      const dir = ["ArrowDown", "PageDown", " "].includes(e.key) && !e.shiftKey ? 1
        : ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey) ? -1 : 0;
      if (dir && turn(dir)) e.preventDefault();
    }

    // ---- touch: a swipe turns one card; the page doesn't drift while the finger is down ----
    let startY = 0;
    let decided: "snap" | "native" | null = null;
    function onTouchStart(e: TouchEvent) {
      if (e.touches.length !== 1) { decided = "native"; return; }
      startY = e.touches[0].clientY;
      decided = null;
    }
    function onTouchMove(e: TouchEvent) {
      if (decided === "native") return;
      const dy = startY - e.touches[0].clientY; // > 0: finger up, page goes down
      if (decided === null) {
        if (Math.abs(dy) < 6) return;
        const dir = dy > 0 ? 1 : -1;
        decided = performance.now() < busyUntil || targetFor(dir) !== null ? "snap" : "native";
      }
      if (decided === "snap" && e.cancelable) e.preventDefault();
    }
    function onTouchEnd(e: TouchEvent) {
      if (decided !== "snap") return;
      const dy = startY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 30) turn(dy > 0 ? 1 : -1);
      decided = null;
    }

    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  return null;
}
