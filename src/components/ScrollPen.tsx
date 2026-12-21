"use client";

import { useEffect, useRef } from "react";

/**
 * A gold quill that writes the invitation onto the hero scroll once it has unrolled.
 *
 * It lives inside .scroll-text. When the doors open (html[data-opened]) it waits for the unroll,
 * then measures every line (.st) as laid out, row by row where a line wraps, and plays:
 *  - for each line, a clip-path that opens behind the pen's nib, left to right, row after row;
 *  - for the pen, one path across the whole text: in from the side, along each row with a small
 *    up-and-down scribble, a quick hop to the next row, and away at the end.
 * Headings and the monogram catch a gold glint once written.
 *
 * A tap on the scroll, scrolling it out of view or a resize finishes the writing at once.
 * With reduced motion, or without script, the CSS shows the text as before (.scroll-text without
 * data-pen). See "pen" in globals.css.
 */

/** When the unroll is done, from the doors opening: unroll delay 1.1s + 3.6s, see .scroll */
const START_AFTER = 4400;
/** The pen's hop from one row to the next, ms */
const HOP = 80;

type Row = { left: number; right: number; top: number; bottom: number };
type Line = { el: HTMLElement; rows: Row[]; start: number; dur: number; rowTimes: [number, number][] };

/** The rows of text in an element, in its own coordinates */
function rowsOf(el: HTMLElement): Row[] {
  const box = el.getBoundingClientRect();
  let rects: DOMRect[] = [];
  if (el.textContent?.trim()) {
    const range = document.createRange();
    range.selectNodeContents(el);
    rects = Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
  }
  if (!rects.length) rects = [box]; // the monogram: no text, the box itself
  const rows: Row[] = [];
  for (const r of rects) {
    const row = rows.find((w) => Math.abs(w.top - (r.top - box.top)) < 4);
    if (row) {
      row.left = Math.min(row.left, r.left - box.left);
      row.right = Math.max(row.right, r.right - box.left);
      row.bottom = Math.max(row.bottom, r.bottom - box.top);
    } else {
      rows.push({ left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top });
    }
  }
  return rows.sort((a, b) => a.top - b.top);
}

export default function ScrollPen() {
  const penRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pen = penRef.current;
    const text = pen?.parentElement;
    const scroll = text?.closest<HTMLElement>(".scroll");
    if (!pen || !text || !scroll) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    text.dataset.pen = ""; // from here the lines wait for the pen
    const root = document.documentElement;
    const anims: Animation[] = [];
    let timer = 0;
    let started = false;
    let done = false;
    let io: IntersectionObserver | undefined;

    const finish = () => {
      if (done) return;
      done = true;
      for (const a of anims) a.finish();
    };

    const write = async () => {
      if (started) return;
      started = true;
      await document.fonts?.ready;
      if (done) return;

      const els = Array.from(text.querySelectorAll<HTMLElement>(".st"));
      const tBox = text.getBoundingClientRect();
      const width = tBox.width || 1;

      // the timeline: each line's rows in turn, the pen hopping between them
      const lines: Line[] = [];
      let t = 420; // the pen flies in first
      for (const el of els) {
        const rows = rowsOf(el);
        const slow = el.classList.contains("st-name") ? 1.7 : el.classList.contains("st-mono") ? 1.3 : 1;
        const start = t;
        const rowTimes: [number, number][] = [];
        rows.forEach((r, i) => {
          if (i) t += HOP;
          const d = (90 + 260 * ((r.right - r.left) / width)) * slow;
          rowTimes.push([t - start, t - start + d]);
          t += d;
        });
        lines.push({ el, rows, start, dur: t - start, rowTimes });
        t += HOP;
      }
      const total = t + 500; // and flies off

      // each line opens behind the nib
      for (const { el, rows, start, dur, rowTimes } of lines) {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const pad = parseFloat(getComputedStyle(el).fontSize) * 0.5; // swashes and accents
        const shape = (k: number, x: number) => {
          const top = k === 0 ? -pad : rows[k].top;
          const bot = k === rows.length - 1 ? h + pad : rows[k + 1].top;
          return `polygon(${-pad}px ${-pad}px, ${w + pad}px ${-pad}px, ${w + pad}px ${top}px, ${x}px ${top}px, ${x}px ${bot}px, ${-pad}px ${bot}px)`;
        };
        const frames: Keyframe[] = [];
        rows.forEach((r, k) => {
          const [a, b] = rowTimes[k];
          frames.push({ offset: a / dur, clipPath: shape(k, r.left - pad * 0.4), easing: "linear" });
          // hold the written row until the pen reaches the next one
          frames.push({ offset: b / dur, clipPath: shape(k, r.right + pad), easing: "steps(1, end)" });
        });
        frames[0].offset = 0;
        frames[frames.length - 1].offset = 1;
        const anim = el.animate(frames, { duration: dur, delay: start, fill: "both" });
        anims.push(anim);
        anim.finished
          .then(() => {
            el.style.clipPath = "none";
            anim.cancel();
            if (el.matches(".st-glint, .st-mono") && !done) {
              anims.push(
                el.animate([{ backgroundPosition: "100% 0" }, { backgroundPosition: "0 0" }], {
                  duration: 1500,
                  easing: "ease-in-out",
                }),
              );
            }
          })
          .catch(() => {});
      }

      // the pen's path, in .scroll-text's coordinates, by the tip of its nib
      const frames: Keyframe[] = [];
      const at = (ms: number, x: number, y: number, rot: number, opacity = 1) =>
        frames.push({ offset: ms / total, transform: `translate(${x}px, ${y}px) rotate(${rot}deg)`, opacity });
      const first = lines[0];
      const firstY = first ? first.rows[0].bottom - (first.rows[0].bottom - first.rows[0].top) * 0.25 : 0;
      at(0, width + 40, firstY - 70, 14, 0);
      for (const { el, rows, start, rowTimes } of lines) {
        const box = el.getBoundingClientRect();
        const ox = box.left - tBox.left;
        const oy = box.top - tBox.top;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        rows.forEach((r, k) => {
          const [a, b] = rowTimes[k];
          const y = oy + r.bottom - (r.bottom - r.top) * 0.25;
          const steps = Math.max(2, Math.round((r.right - r.left) / (fs * 0.9)));
          for (let s = 0; s <= steps; s++) {
            const f = s / steps;
            const up = s % 2 === 1;
            at(start + a + (b - a) * f, ox + r.left + (r.right - r.left) * f, y - (up ? fs * 0.16 : 0), up ? -4 : 2);
          }
        });
      }
      const end = lines.at(-1);
      const endY = end ? end.el.getBoundingClientRect().top - tBox.top + end.rows.at(-1)!.top : 0;
      at(total, width + 50, endY - 90, 16, 0);
      anims.push(pen.animate(frames, { duration: total, fill: "both", easing: "linear" }));

      // a reader in a hurry gets the whole text
      io = new IntersectionObserver(([e]) => !e.isIntersecting && finish());
      io.observe(scroll);
    };

    const go = () => {
      timer = window.setTimeout(write, START_AFTER);
    };
    let mo: MutationObserver | undefined;
    if (root.hasAttribute("data-opened")) go();
    else {
      mo = new MutationObserver(() => {
        if (root.hasAttribute("data-opened")) {
          mo?.disconnect();
          go();
        }
      });
      mo.observe(root, { attributes: true, attributeFilter: ["data-opened"] });
    }

    const onSkip = () => started && finish();
    scroll.addEventListener("click", onSkip);
    window.addEventListener("resize", finish);

    return () => {
      clearTimeout(timer);
      mo?.disconnect();
      io?.disconnect();
      scroll.removeEventListener("click", onSkip);
      window.removeEventListener("resize", finish);
      for (const a of anims) a.cancel();
      for (const el of text.querySelectorAll<HTMLElement>(".st")) el.style.clipPath = "";
      delete text.dataset.pen;
    };
  }, []);

  return (
    <span ref={penRef} className="scroll-pen" aria-hidden="true">
      {/* a gold-barred feather quill, its nib at the bottom-left corner */}
      <svg viewBox="0 0 64 64">
        <defs>
          <linearGradient id="quill-vane" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#f6ecd2" />
            <stop offset=".55" stopColor="#fffaf0" />
            <stop offset="1" stopColor="#e4c98a" />
          </linearGradient>
        </defs>
        <path d="M13 50 C17 31 33 13 62 1 C57 22 41 40 13 50 Z" fill="url(#quill-vane)" stroke="#b8893a" strokeWidth=".8" />
        <path d="M22 39 L33 37 M27 32 L39 30 M33 25 L45 23 M39 18 L51 16 M46 11 L57 9 M20 36 L24 26 M27 29 L30 19 M34 22 L37 13" stroke="#c9a45a" strokeWidth=".7" strokeLinecap="round" />
        <path d="M5 59 L60 3" stroke="#a87a2e" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M1 63 L5 54 L10 59 Z" fill="#3b2a18" />
        <path d="M5 54 L10 59 L12 57 L7 52 Z" fill="#c99a45" />
      </svg>
    </span>
  );
}
