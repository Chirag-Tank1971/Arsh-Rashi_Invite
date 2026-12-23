"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { dayParts, emit, ordinal, prefersReducedMotion } from "@/lib/invite";
import Flourish from "./Flourish";
import { RIM, RIM_BOX, RIM_LENGTH } from "./hibiscusRim";

/** The olive hibiscus that covers the date: assets-source/hibiscus.png, cut out of its white
 *  (scripts/cut-hibiscus.cjs, which also makes the ivory flower the date sits on) */
const FLOWER = { src: "/reveal/hibiscus.webp", width: 900, height: 827 };
/** Scratch away this share of the flower and the rest of it melts, the date shown whole */
const ENOUGH = 0.45;
/** The scratch's radius, in CSS px: about a fingertip */
const BRUSH = 20;
/** The grid that keeps count of what has been scratched (cells about 9 px square on a phone) */
const GX = 26;
const GY = 24;

/** loading: the flower is not yet painted · ready: waiting to be scratched · shown: the date is out */
type Phase = "loading" | "ready" | "scratching" | "shown";
type Point = [number, number];

/**
 * The date, kept back until the guest asks: a large olive hibiscus, and the date is under it.
 * The guest scratches the flower away (finger or mouse); once enough of it is gone the rest
 * melts, the date glows and the bell rings (see Sfx.tsx). For keyboards and screen
 * readers, a "Reveal the date" button shows when focused. See ".reveal-date" in globals.css.
 */
export default function DateReveal({ title, days }: { title: string; days: string[] }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const canvas = useRef<HTMLCanvasElement>(null);
  const flower = useRef<HTMLImageElement>(null);
  const date = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const scratch = useRef({
    cells: new Uint8Array(GX * GY),
    /** the cells that count: those well inside the flower (from its picture, when painted) */
    inside: new Uint8Array(GX * GY),
    insideCount: 0,
    cleared: 0,
    down: false,
    last: null as Point | null,
    revealed: false,
  });

  /** Paint the flower onto the canvas, once its picture has loaded: from then on it can be scratched */
  function paint() {
    const c = canvas.current;
    const img = flower.current;
    if (!c || !img?.complete || !img.naturalWidth || scratch.current.revealed) return;
    const r = c.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    c.width = Math.round(r.width * dpr);
    c.height = Math.round(r.height * dpr);
    c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
    // which cells of the count's grid the flower covers: its picture drawn as small as the grid
    const s = scratch.current;
    const grid = document.createElement("canvas");
    grid.width = GX;
    grid.height = GY;
    const g = grid.getContext("2d", { willReadFrequently: true });
    if (g) {
      g.drawImage(img, 0, 0, GX, GY);
      const px = g.getImageData(0, 0, GX, GY).data;
      for (let k = 0; k < GX * GY; k++) s.inside[k] = px[k * 4 + 3] > 230 ? 1 : 0;
    }
    s.insideCount = s.inside.reduce((n, v) => n + v, 0);
    if (s.insideCount < 20) { // (no reading: count the middle of the card)
      s.inside.forEach((_, k) => {
        const x = ((k % GX) + 0.5) / GX - 0.5;
        const y = (Math.floor(k / GX) + 0.5) / GY - 0.5;
        s.inside[k] = 4 * (x * x + y * y) <= 0.8 ? 1 : 0;
      });
      s.insideCount = s.inside.reduce((n, v) => n + v, 0);
    }
    setPhase((p) => (p === "loading" ? "ready" : p));
  }

  // the picture may have loaded before this page came alive
  useEffect(() => paint(), []);

  // once the date is out, take the guest's focus there (the button is gone)
  useEffect(() => {
    if (phase === "shown") date.current?.focus({ preventScroll: true });
  }, [phase]);

  // waiting to be scratched: every few seconds the flower swells a little and settles back,
  // asking to be touched (with the gleam in globals.css). In script, not CSS, so that a touch
  // in mid-swell eases it back to its size rather than snapping it there under the finger.
  useEffect(() => {
    const el = card.current;
    if (phase !== "ready" || !el || prefersReducedMotion()) return;
    const swell = el.animate(
      [
        { scale: 1, easing: "ease-in-out" },
        { scale: 1.07, offset: 0.22, easing: "ease-in-out" },
        { scale: 1, offset: 0.44 },
        { scale: 1 },
      ],
      { duration: 3000, delay: 600, iterations: Infinity },
    );
    return () => {
      const now = getComputedStyle(el).scale;
      swell.cancel();
      if (now !== "none" && now !== "1") el.animate([{ scale: now }, { scale: 1 }], { duration: 250, easing: "ease-out" });
    };
  }, [phase]);

  function reveal() {
    const s = scratch.current;
    if (s.revealed) return;
    s.revealed = true;
    s.down = false;
    setPhase("shown");
    emit("date");
  }

  /** Where a pointer is, as a share of the card's width and height */
  function at(e: { clientX: number; clientY: number }): Point {
    const r = canvas.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  }

  /** Scratch a stroke from the last point to p, and count the cells it clears */
  function scratchTo(p: Point) {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const s = scratch.current;
    const from = s.last ?? p;
    s.last = p;
    const { width: w, height: h } = c.getBoundingClientRect();

    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = (2 * BRUSH * c.width) / w;
    ctx.beginPath();
    ctx.moveTo(from[0] * c.width, from[1] * c.height);
    ctx.lineTo(p[0] * c.width + 0.01, p[1] * c.height); // (a dot, for a tap)
    ctx.stroke();

    // walk the stroke in half-brush steps, marking the cells under the brush
    const cw = w / GX;
    const ch = h / GY;
    const steps = Math.max(1, Math.ceil(Math.hypot((p[0] - from[0]) * w, (p[1] - from[1]) * h) / (BRUSH / 2)));
    for (let k = 0; k <= steps; k++) {
      const x = (from[0] + ((p[0] - from[0]) * k) / steps) * w;
      const y = (from[1] + ((p[1] - from[1]) * k) / steps) * h;
      for (let j = Math.max(0, Math.floor((y - BRUSH) / ch)); j <= Math.min(GY - 1, Math.floor((y + BRUSH) / ch)); j++)
        for (let i = Math.max(0, Math.floor((x - BRUSH) / cw)); i <= Math.min(GX - 1, Math.floor((x + BRUSH) / cw)); i++) {
          const n = j * GX + i;
          if (!s.inside[n] || s.cells[n] || ((i + 0.5) * cw - x) ** 2 + ((j + 0.5) * ch - y) ** 2 > BRUSH * BRUSH) continue;
          s.cells[n] = 1;
          s.cleared++;
        }
    }
    if (s.cleared >= ENOUGH * s.insideCount) reveal();
  }

  function onDown(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (phase === "loading" || phase === "shown" || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    scratch.current.down = true;
    scratch.current.last = null;
    if (phase === "ready") setPhase("scratching");
    scratchTo(at(e));
  }

  function onMove(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!scratch.current.down) return;
    // every point the finger passed since the last frame, for a smooth stroke
    const all = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const ev of all.length ? all : [e.nativeEvent]) {
      if (!scratch.current.down) break;
      scratchTo(at(ev));
    }
  }

  function onUp() {
    scratch.current.down = false;
    scratch.current.last = null;
  }

  const nums = days.map((d) => Number(d.slice(8, 10)));
  const [month, year] = dayParts(days[0]).monthYear.split(" ");
  const shown = phase === "shown";

  return (
    <div className="rd" data-phase={phase}>
      {/* named for screen readers only: on the page the flower and its hint say it */}
      <h2 className="sr-only">{title}</h2>
      <Flourish id="rd" className="rd-flourish" />

      <div className="rd-card" ref={card}>
        {/* the date, on an ivory flower under the olive one */}
        <div className="rd-date" ref={date} tabIndex={-1} aria-hidden={!shown}>
          <p className="rd-days">
            {nums.map((n, i) => (
              <span key={n} className="rd-day">
                {i > 0 && <span className="rd-amp"> &amp; </span>}
                {n}
                <sup>{ordinal(n)}</sup>
              </span>
            ))}
          </p>
          <p className="rd-month">
            {month} <span className="rd-year">{year}</span>
          </p>
        </div>
        {/* the flower's picture: shown until it is painted onto the canvas, which is what is scratched */}
        <Image
          ref={flower}
          className="rd-cover"
          src={FLOWER.src}
          width={FLOWER.width}
          height={FLOWER.height}
          alt=""
          sizes="(max-width: 30rem) 88vw, 26rem"
          onLoad={paint}
          onError={() => setPhase("shown")}
        />
        <canvas
          ref={canvas}
          className="rd-scratch"
          aria-hidden="true"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
        {/* once it is scratched free, a gold line runs round the date's flower on its rim */}
        <svg
          className="rd-rim"
          viewBox={`0 0 ${RIM_BOX.width} ${RIM_BOX.height}`}
          style={{ "--rim": `${RIM_LENGTH}px` } as React.CSSProperties}
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id="rd-rim-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#b8862e" />
              <stop offset=".35" stopColor="#f3d68a" />
              <stop offset=".55" stopColor="#c99a3c" />
              <stop offset=".8" stopColor="#f0cf7c" />
              <stop offset="1" stopColor="#a8792a" />
            </linearGradient>
          </defs>
          <path d={RIM} />
        </svg>
      </div>

      <p className="rd-hint" aria-hidden="true">
        Scratch the flower to reveal the date
      </p>
      {!shown && (
        <button type="button" className="rd-key" onClick={reveal}>
          Reveal the date
        </button>
      )}
    </div>
  );
}
