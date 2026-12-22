"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { dayParts, emit, ordinal, prefersReducedMotion } from "@/lib/invite";
import Flourish from "./Flourish";

/**
 * The clip: two Sufi dervishes whirl, then part and spin away off either side. It is the end of
 * assets-source/cards-with-names/Sufi-Whirl-Transparent.webm (4.6 s to 7.3 s, where the frame
 * is left empty), cropped to the band they dance in and made an animated WebP that plays once:
 * a transparent WebM keeps its transparency in Chrome and Firefox but not in Safari, which every
 * iPhone uses; an animated WebP is transparent in all of them. The still is its first frame.
 */
const CLIP = "/reveal/whirl.webp";
const STILL = "/reveal/whirl-still.webp";
/** How far into the clip the dancers have parted enough for the date to come up between them */
const DATE_AT = 1100;
/** The clip's length (68 frames of 40 ms) */
const CLIP_MS = 2720;

type Phase = "waiting" | "playing" | "shown" | "done";

/** The clip's bytes, fetched once (null if it could not be had) */
function loadClip(clip: { current: Promise<Blob | null> | null }) {
  return (clip.current ??= fetch(CLIP)
    .then((r) => (r.ok ? r.blob() : null))
    .catch(() => null));
}

/**
 * The date, kept back until the guest asks: two dervishes stand between two drapes with a button
 * under them. A tap plays the clip; as the dancers whirl apart, off behind the drapes, the days
 * come up where they stood (and the bell rings, see Sfx.tsx). See ".reveal-date" in globals.css.
 */
export default function DateReveal({ title, days }: { title: string; days: string[] }) {
  const [phase, setPhase] = useState<Phase>("waiting");
  const [src, setSrc] = useState(STILL);
  const clip = useRef<Promise<Blob | null> | null>(null);
  const timers = useRef<number[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const date = useRef<HTMLDivElement>(null);

  // fetch the clip once the section is near, so the tap plays it at once
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        loadClip(clip);
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    const pending = timers.current;
    return () => {
      io.disconnect();
      pending.forEach(clearTimeout);
    };
  }, []);

  const shown = phase === "shown" || phase === "done";

  // once the date is up, take the guest's focus there (the button is gone)
  useEffect(() => {
    if (shown) date.current?.focus({ preventScroll: true });
  }, [shown]);

  function show() {
    setPhase("shown");
    emit("date");
  }

  /** Without the clip (reduced motion, or it could not load): the dancers step aside for the date */
  function showStill() {
    setPhase("done");
    emit("date");
  }

  async function reveal() {
    if (phase !== "waiting") return;
    if (prefersReducedMotion()) return showStill();
    setPhase("playing");
    const blob = await loadClip(clip);
    if (!blob) return showStill();
    // a fresh address, so the clip starts from its first frame (onLoad below times the date)
    setSrc(URL.createObjectURL(blob));
  }

  /** The clip has loaded and begins: the date comes up as the dancers part, then the clip is put away */
  function onClipStart() {
    if (src === STILL) return;
    timers.current.push(
      window.setTimeout(show, DATE_AT),
      window.setTimeout(() => {
        setPhase("done");
        URL.revokeObjectURL(src);
      }, CLIP_MS + 100),
    );
  }

  const nums = days.map((d) => Number(d.slice(8, 10)));
  const { monthYear } = dayParts(days[0]);

  return (
    <div className="rd" ref={root} data-phase={phase}>
      {/* named for screen readers only: on the page the dancers and the button say it */}
      <h2 className="sr-only">{title}</h2>
      <Flourish id="rd" className="rd-flourish" />

      <div className="rd-stage">
        {/* the date, under the dancers: they whirl away over it */}
        <div className="rd-date" ref={date} tabIndex={-1}>
          {shown && (
            <>
              <p className="rd-days">
                {nums.map((n, i) => (
                  <span key={n}>
                    {i > 0 && <span className="rd-amp"> &amp; </span>}
                    {n}
                    <sup>{ordinal(n)}</sup>
                  </span>
                ))}
              </p>
              <p className="rd-month">{monthYear}</p>
            </>
          )}
        </div>
        {phase !== "done" && (
          // eslint-disable-next-line @next/next/no-img-element -- an animated clip, swapped in on a tap
          <img
            className="rd-whirl"
            src={src}
            width={720}
            height={400}
            alt=""
            aria-hidden="true"
            decoding="async"
            onLoad={onClipStart}
          />
        )}
      </div>

      {/* the drapes either side, over the stage: the dancers whirl off behind them. The picture is
          the left drape (cut from assets-source/curtain.png, its paper made clear); the right is it
          mirrored. */}
      {(["l", "r"] as const).map((side) => (
        <Image
          key={side}
          className={`rd-curtain rd-curtain-${side}`}
          src="/reveal/curtain.webp"
          width={388}
          height={1200}
          alt=""
          sizes="(max-width: 44rem) 30vw, 12rem"
        />
      ))}

      <button type="button" className="btn btn-solid rd-btn" onClick={reveal} disabled={phase !== "waiting"}>
        Reveal the date
      </button>
    </div>
  );
}
