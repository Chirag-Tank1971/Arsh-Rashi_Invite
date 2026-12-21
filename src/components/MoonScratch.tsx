"use client";

import { useEffect, useRef, useState } from "react";
import { emit } from "@/lib/invite";
import { haptic } from "@/lib/sfx";
import Countdown from "./Countdown";

/** A moon drawn on canvas; scratching it away shows the date in a daytime sky. */
export default function MoonScratch({ dateText, countdownTo }: { dateText: string; countdownTo: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const w = wrap.current;
    const c = canvas.current;
    const ctx = c?.getContext("2d", { willReadFrequently: true });
    if (!w || !c || !ctx) return;
    let size = 0;
    let drawing = false;
    let last = { x: 0, y: 0 };
    let moves = 0;
    let finished = false;

    const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const paint = () => {
      size = w.getBoundingClientRect().width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = c.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      const R = size / 2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(R, R, R, 0, 7);
      ctx.clip();
      const g = ctx.createRadialGradient(R * 0.7, R * 0.65, R * 0.1, R, R, R);
      g.addColorStop(0, "#fbf8ef");
      g.addColorStop(0.6, "#dcd7cb");
      g.addColorStop(1, "#a29d93");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      const rnd = seeded(11);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = "rgba(130,125,118,.12)";
        ctx.beginPath();
        ctx.ellipse(
          R + (rnd() - 0.5) * R * 1.1, R + (rnd() - 0.5) * R * 1.1,
          R * (0.18 + rnd() * 0.22), R * (0.12 + rnd() * 0.18), rnd() * 3, 0, 7,
        );
        ctx.fill();
      }
      for (let i = 0; i < 16; i++) {
        const cx = R + (rnd() - 0.5) * R * 1.6;
        const cy = R + (rnd() - 0.5) * R * 1.6;
        const cr = R * (0.03 + rnd() * 0.09);
        ctx.fillStyle = "rgba(110,104,96,.3)";
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, 7);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.35)";
        ctx.lineWidth = Math.max(1, cr * 0.18);
        ctx.beginPath();
        ctx.arc(cx + cr * 0.12, cy + cr * 0.12, cr, 3.6, 5.8);
        ctx.stroke();
      }
      const shade = ctx.createLinearGradient(0, 0, size, size);
      shade.addColorStop(0.45, "rgba(20,24,60,0)");
      shade.addColorStop(1, "rgba(20,24,60,.35)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, size, size);
      ctx.restore();
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      setDone(true);
      emit("petals", 50);
      emit("date"); // the bell and a celebratory buzz (see Sfx.tsx)
    };
    const pos = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const scratch = (a: { x: number; y: number }, b: { x: number; y: number }) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = size * 0.16;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    };
    const check = () => {
      const { data } = ctx.getImageData(0, 0, c.width, c.height);
      const R = c.width / 2;
      let total = 0;
      let clear = 0;
      for (let y = 0; y < c.height; y += 6)
        for (let x = 0; x < c.width; x += 6) {
          if ((x - R) ** 2 + (y - R) ** 2 > R * R) continue;
          total++;
          if (data[(y * c.width + x) * 4 + 3] < 40) clear++;
        }
      if (clear / total > 0.45) finish();
    };
    const down = (e: PointerEvent) => {
      if (finished) return;
      drawing = true;
      c.setPointerCapture(e.pointerId);
      last = pos(e);
      scratch(last, last);
    };
    const move = (e: PointerEvent) => {
      if (!drawing || finished) return;
      const p = pos(e);
      scratch(last, p);
      last = p;
      if (++moves % 8 === 0) {
        haptic(4); // a faint grain under the finger while scratching
        check();
      }
    };
    const up = () => {
      if (drawing) {
        drawing = false;
        check();
      }
    };
    const onResize = () => {
      if (!finished && Math.abs(w.getBoundingClientRect().width - size) > 2) paint();
    };
    const onReveal = () => finish();

    paint();
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
    w.addEventListener("moon:reveal", onReveal);
    window.addEventListener("resize", onResize);
    return () => {
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerup", up);
      c.removeEventListener("pointercancel", up);
      w.removeEventListener("moon:reveal", onReveal);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <div ref={wrap} className={`moon-wrap${done ? " done" : ""}`}>
        <div className="moon-under">
          <p className="moon-date script">{dateText}</p>
        </div>
        <canvas ref={canvas} className="moon-canvas" aria-hidden="true" />
      </div>
      {done ? (
        <Countdown to={countdownTo} />
      ) : (
        <button
          className="text-btn"
          type="button"
          onClick={() => wrap.current?.dispatchEvent(new Event("moon:reveal"))}
        >
          Show the date
        </button>
      )}
    </>
  );
}
