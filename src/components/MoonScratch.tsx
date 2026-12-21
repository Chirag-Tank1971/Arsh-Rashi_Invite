"use client";

import { useEffect, useRef, useState } from "react";
import { emit } from "@/lib/invite";
import { haptic } from "@/lib/sfx";
import { HEART } from "@/lib/heartArt";
import Countdown from "./Countdown";

/** A watercolour heart on canvas; scratching it away shows the date on a pale wash. */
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
    let samples: number[] = []; // canvas pixel offsets inside the heart, for the "how much is scratched" check
    let scratched = false;
    const heart = new Path2D(HEART);
    // the gold-foil cover (lib/heartArt.ts, rendered to public/art by scripts/paint-art.mjs);
    // until it has loaded a plain gold heart keeps the date hidden
    const art = new Image();
    art.decoding = "async";
    art.src = "/art/heart-foil.webp";

    const paint = () => {
      size = w.getBoundingClientRect().width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = c.height = Math.round(size * dpr);
      const k = size / 100; // heart units → css px
      ctx.globalCompositeOperation = "source-over";
      ctx.save();
      ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
      if (art.complete && art.naturalWidth) {
        ctx.drawImage(art, 0, 0, 100, 100);
      } else {
        ctx.fillStyle = "#c79a45"; // plain gold until the foil picture loads
        ctx.translate(50, 49);
        ctx.scale(1.035, 1.035);
        ctx.translate(-50, -49);
        ctx.fill(heart);
      }
      ctx.restore();

      // isPointInPath maps the path through the current transform; the point stays in canvas pixels
      ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
      samples = [];
      for (let y = 0; y < c.height; y += 6)
        for (let x = 0; x < c.width; x += 6)
          if (ctx.isPointInPath(heart, x, y)) samples.push((y * c.width + x) * 4 + 3);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      setDone(true);
      const r = c.getBoundingClientRect();
      emit("shower", r.top + r.height / 2); // petals burst from the heart, then rain down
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
      let clear = 0;
      for (const i of samples) if (data[i] < 40) clear++;
      if (samples.length && clear / samples.length > 0.45) finish();
    };
    const down = (e: PointerEvent) => {
      if (finished) return;
      drawing = scratched = true;
      w.classList.add("scratching"); // the heartbeat rests while a finger is on it
      c.setPointerCapture(e.pointerId);
      last = pos(e);
      scratch(last, last);
    };
    const move = (e: PointerEvent) => {
      if (!drawing || finished) return;
      const p = pos(e);
      scratch(last, p);
      last = p;
      if (++moves % 8 === 0) haptic(4); // a faint grain under the finger while scratching
      if (moves % 24 === 0) check(); // reading the canvas back is the costly part: not too often
    };
    const up = () => {
      if (drawing) {
        drawing = false;
        w.classList.remove("scratching");
        check();
      }
    };
    const onResize = () => {
      if (!finished && Math.abs(w.getBoundingClientRect().width - size) > 2) paint();
    };
    const onReveal = () => finish();

    paint();
    art.onload = () => {
      if (!scratched && !finished) paint(); // swap the plain heart for the painting
    };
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
      art.onload = null;
    };
  }, []);

  return (
    <>
      <div ref={wrap} className={`moon-wrap${done ? " done" : ""}`}>
        <div className="moon-under">
          <p className="moon-date script"><span className="fx-glint">{dateText}</span></p>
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
