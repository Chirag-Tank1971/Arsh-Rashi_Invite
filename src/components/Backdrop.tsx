"use client";

import { useEffect, useRef } from "react";
import { on, prefersReducedMotion } from "@/lib/invite";

/* ---------- Sky: colours follow the scene in the middle of the screen ---------- */

const SKIES: Record<string, { c: [string, string, string]; star: number }> = {
  dusk: { c: ["#2a1e4f", "#9c4062", "#f2a05a"], star: 0.35 },
  night: { c: ["#060a22", "#111842", "#2a2f66"], star: 1 },
  dawn: { c: ["#4f6aa8", "#f0b9a8", "#ffe0b3"], star: 0.08 },
  day: { c: ["#78aee0", "#cfe4f4", "#fff1d6"], star: 0 },
  gold: { c: ["#f0bf6a", "#fbe3b0", "#fff5e1"], star: 0 },
  sunset: { c: ["#2b0b2a", "#8e2f45", "#f08a4b"], star: 0.3 },
};
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const lum = ([r, g, b]: number[]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

function Sky() {
  useEffect(() => {
    const root = document.documentElement;
    let anchors: { y: number; sky: (typeof SKIES)[string] }[] = [];
    let light: boolean | null = null;
    let queued = false;

    const measure = () => {
      anchors = [...document.querySelectorAll<HTMLElement>(".scene")].map((s) => ({
        y: s.offsetTop + s.offsetHeight / 2,
        sky: SKIES[s.dataset.sky ?? "night"] ?? SKIES.night,
      }));
    };
    const paint = () => {
      queued = false;
      if (!anchors.length) return;
      const y = window.scrollY + window.innerHeight / 2;
      let i = 0;
      while (i < anchors.length - 2 && y > anchors[i + 1].y) i++;
      const a = anchors[i];
      const b = anchors[i + 1] ?? a;
      let t = b === a ? 0 : Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y)));
      t = t * t * (3 - 2 * t);
      const cols = a.sky.c.map((c, k) => mix(hex(c), hex(b.sky.c[k]), t));
      cols.forEach((c, k) => root.style.setProperty(`--s${k + 1}`, `rgb(${c})`));
      root.style.setProperty("--star", (a.sky.star + (b.sky.star - a.sky.star) * t).toFixed(3));
      const isLight = lum(cols[1]) > 0.55;
      if (isLight !== light) {
        light = isLight;
        document.body.classList.toggle("light", isLight);
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", `rgb(${cols[0]})`);
      }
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
    onResize();
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return <div className="sky" aria-hidden="true" />;
}

/* ---------- Stars ---------- */

function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.scale(dpr, dpr);
      const n = Math.round((w * h) / 3500);
      for (let i = 0; i < n; i++) {
        ctx.globalAlpha = 0.3 + Math.random() * 0.7;
        ctx.fillStyle = Math.random() < 0.15 ? "#ffe2a8" : "#fff";
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h * 0.85, 0.3 + Math.random(), 0, 7);
        ctx.fill();
      }
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);
  return <canvas ref={ref} className="stars" aria-hidden="true" />;
}

/* ---------- Marigold petals ---------- */

type Petal = {
  x: number; y: number; vx: number; vy: number; term: number;
  r: number; vr: number; s: number; ph: number; col: string;
};
const COLORS = ["#f28c28", "#ffb627", "#e8590c", "#c2185b", "#ffd166"];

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
      list = list.filter((p) => p.y < h + 30);
      for (const p of list) {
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
    return () => {
      window.removeEventListener("resize", size);
      offOpen();
      offPetals();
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
      <Stars />
      <Petals />
    </>
  );
}
