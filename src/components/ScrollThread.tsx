"use client";

import { useEffect, useRef } from "react";

/**
 * How far through the invitation you are, as a gold vine growing down the right edge of the
 * screen with a bud at its tip; at the very end the bud opens into a flower. It shows once
 * the doors are open (see "gold thread" in globals.css). Updated on the elements themselves,
 * once a frame at most, so scrolling stays cheap.
 */
export default function ScrollThread() {
  const box = useRef<HTMLDivElement>(null);
  const win = useRef<HTMLSpanElement>(null);
  const vine = useRef<HTMLSpanElement>(null);
  const bud = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const b = box.current;
    const w = win.current;
    const v = vine.current;
    const d = bud.current;
    if (!b || !w || !v || !d) return;
    let max = 1;
    let height = 0;
    let queued = false;
    let bloomed = false;
    const paint = () => {
      queued = false;
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      // the window over the vine slides down while the vine inside slides back by as much, so
      // the vine stays put and is uncovered from the top: transforms only, nothing is repainted
      const hidden = ((1 - p) * height).toFixed(1);
      w.style.transform = `translate3d(0, -${hidden}px, 0)`;
      v.style.transform = `translate3d(0, ${hidden}px, 0)`;
      d.style.transform = `translate3d(0, ${(p * height).toFixed(1)}px, 0)`;
      const open = p > 0.985;
      if (open !== bloomed) {
        bloomed = open;
        b.classList.toggle("bloom", open);
      }
    };
    const measure = () => {
      max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      height = b.clientHeight;
      paint();
    };
    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(paint);
      }
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div ref={box} className="thread" aria-hidden="true">
      <span ref={win} className="thread-win">
        <span ref={vine} className="thread-vine" />
      </span>
      <span ref={bud} className="thread-bud">
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <i key={k} style={{ "--k": k } as React.CSSProperties} />
        ))}
      </span>
    </div>
  );
}
