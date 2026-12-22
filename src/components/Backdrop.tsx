"use client";

import { useEffect, useRef } from "react";
import { on, prefersReducedMotion } from "@/lib/invite";

/* ---------- Sky: its shade follows the scene in the middle of the screen ---------- */

// A whitish theme: every sky is a soft ivory, warmer or cooler by a shade (the colours are in
// globals.css, ".sky[data-sky=…]"), so the page still shifts gently as you scroll.
//
// Only the sky's data-sky changes, and only when another scene takes the middle of the screen;
// the colours then glide over in CSS (registered --s1..--s3). Writing colour variables on the
// page root every frame, as before, made the browser restyle the whole page on every frame of
// scrolling.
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
    document.body.classList.add("light"); // every sky is pale: dark ink throughout
    onResize();
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return <div ref={ref} className="sky" aria-hidden="true" />;
}

/* ---------- Marigold petals ---------- */

type Petal = {
  x: number; y: number; vx: number; vy: number; term: number;
  r: number; vr: number; s: number; ph: number; col: string;
  /** a gold spark instead of a petal: it glints and fades as `life` runs out */
  life?: number;
};
const COLORS = ["#f28c28", "#ffb627", "#e8590c", "#c2185b", "#ffd166"];
// the date shower adds roses to the marigolds
const SHOWER = [...COLORS, "#e8899a", "#f4b6c2", "#d94f6e"];

function Petals() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx || prefersReducedMotion()) return;
    let list: Petal[] = [];
    let w = 0;
    let h = 0;
    let t = 0;
    let running = false;
    let ambientId: ReturnType<typeof setInterval> | undefined;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const make = (burst: boolean): Petal => ({
      x: burst ? w / 2 + rand(-0.15, 0.15) * w : rand(0, w),
      y: burst ? h * 0.5 : -20,
      vx: burst ? rand(-5, 5) : rand(-0.3, 0.3),
      vy: burst ? rand(-9, -3) : rand(0.6, 1.2),
      term: rand(1.1, 2),
      r: rand(0, 6.28),
      vr: rand(-0.06, 0.06),
      s: rand(5, 10),
      ph: rand(0, 6.28),
      col: COLORS[Math.floor(Math.random() * COLORS.length)],
    });
    const loop = () => {
      t += 0.02;
      ctx.clearRect(0, 0, w, h);
      list = list.filter((p) => p.y < h + 30 && (p.life === undefined || p.life > 0));
      for (const p of list) {
        if (p.life !== undefined) {
          // spark: slows, sinks a little, twinkles out
          p.life -= 0.016;
          p.vx *= 0.94;
          p.vy = p.vy * 0.94 + 0.05;
          p.x += p.vx;
          p.y += p.vy;
          const a = Math.max(0, p.life) * (0.6 + 0.4 * Math.sin(t * 9 + p.ph));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.globalAlpha = a;
          ctx.fillStyle = p.col;
          ctx.beginPath(); // a four-point star
          ctx.moveTo(0, -p.s); ctx.quadraticCurveTo(0, 0, p.s, 0); ctx.quadraticCurveTo(0, 0, 0, p.s);
          ctx.quadraticCurveTo(0, 0, -p.s, 0); ctx.quadraticCurveTo(0, 0, 0, -p.s);
          ctx.fill();
          ctx.restore();
          continue;
        }
        p.vy = Math.min(p.vy + 0.12, p.term);
        p.vx *= 0.985;
        p.x += p.vx + Math.sin(t + p.ph) * 0.6;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.scale(1, Math.abs(Math.cos(t * 2 + p.ph)) * 0.6 + 0.4);
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 7);
        ctx.fill();
        ctx.restore();
      }
      if (list.length) requestAnimationFrame(loop);
      else running = false;
    };
    const kick = () => {
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    };
    const burst = (n: number) => {
      for (let i = 0; i < n; i++) list.push(make(true));
      kick();
    };

    size();
    window.addEventListener("resize", size);
    const offOpen = on("open", () => {
      timers.push(setTimeout(() => burst(80), 900));
      ambientId ??= setInterval(() => {
        if (!document.hidden && list.length < 10) {
          list.push(make(false));
          kick();
        }
      }, 1600);
    });
    const offPetals = on("petals", (n) => burst(n ?? 40));
    // the date is revealed: petals and gold sparks burst out of the heart in a ring,
    // then a shower of marigolds and roses rains down over the whole screen
    const offShower = on("shower", (y) => {
      const cy = y ?? h / 2;
      for (let i = 0; i < 46; i++) {
        const a = rand(0, 6.28), sp = rand(3, 8.5);
        list.push({ ...make(true), x: w / 2 + Math.cos(a) * 30, y: cy + Math.sin(a) * 30, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.5, col: SHOWER[i % SHOWER.length] });
      }
      for (let i = 0; i < 34; i++) {
        const a = rand(0, 6.28), sp = rand(2, 7);
        list.push({ ...make(true), x: w / 2, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: rand(2.5, 5), col: i % 3 ? "#ffe39a" : "#fff6d8", life: rand(0.8, 1.4) });
      }
      for (let k = 0; k < 7; k++)
        timers.push(setTimeout(() => {
          for (let i = 0; i < 13; i++)
            list.push({ ...make(false), y: rand(-60, -10), vy: rand(1.2, 2.4), term: rand(1.6, 2.6), col: SHOWER[Math.floor(Math.random() * SHOWER.length)] });
          kick();
        }, 350 + k * 260));
      kick();
    });
    return () => {
      window.removeEventListener("resize", size);
      offOpen();
      offPetals();
      offShower();
      clearInterval(ambientId);
      timers.forEach(clearTimeout);
      list = [];
    };
  }, []);
  return <canvas ref={ref} className="petals" aria-hidden="true" />;
}

export default function Backdrop() {
  return (
    <>
      <Sky />
      {/* falling petals switched off: <Petals /> */}
    </>
  );
}
