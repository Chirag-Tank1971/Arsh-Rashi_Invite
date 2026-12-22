"use client";

import { useEffect, useRef, useState } from "react";
import { on } from "@/lib/invite";
import { setSfxMuted } from "@/lib/sfx";

/** How loud the song sits under the door, scroll and bell sounds. */
const VOLUME = 0.75;

/**
 * The song begins at the guest's first tap anywhere (the "open" event, see FirstTap.tsx), fading
 * in: browsers only let audio begin inside a tap. The button is there from the first screen, so a
 * guest who only scrolls can still turn the music on, and once it has been used the first tap
 * leaves the song alone. Pausing it also mutes the sound effects, so there is one control for all
 * sound. (iPhones ignore volume changes made by a page, so there it simply starts at full level.)
 */
export default function MusicButton({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const wanted = useRef(false);
  /** The song has been started, by the first tap or by the button */
  const started = useRef(false);
  const fade = useRef(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const play = () => a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));

    /** Ramp the volume from where it is to `to` over `ms`. */
    const fadeTo = (to: number, ms: number) => {
      cancelAnimationFrame(fade.current);
      const from = a.volume;
      let start = 0;
      const step = (now: number) => {
        if (!start) start = now;
        const p = Math.min(1, (now - start) / ms);
        a.volume = from + (to - from) * p * p * (3 - 2 * p); // smoothstep: no audible corners
        if (p < 1) fade.current = requestAnimationFrame(step);
      };
      fade.current = requestAnimationFrame(step);
    };

    // inside the first tap: the song begins, fading in
    const offOpen = on("open", () => {
      if (started.current) return;
      started.current = true;
      wanted.current = true;
      a.volume = 0;
      play();
      fadeTo(VOLUME, 2500);
    });
    const onVisibility = () => {
      if (document.hidden) a.pause();
      else if (wanted.current) play();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      offOpen();
      cancelAnimationFrame(fade.current);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  function toggle() {
    const a = audio.current;
    if (!a) return;
    started.current = true;
    cancelAnimationFrame(fade.current);
    if (a.paused) {
      wanted.current = true;
      a.volume = VOLUME;
      setSfxMuted(false);
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      wanted.current = false;
      a.pause();
      setSfxMuted(true);
      setPlaying(false);
    }
  }

  return (
    <>
      <audio ref={audio} src={src} loop preload="none" />
      <button
        className="music"
        type="button"
        aria-label={playing ? "Pause music" : "Play music"}
        aria-pressed={playing}
        onClick={toggle}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="ic-note">
          <path d="M9 18.5a2.5 2.5 0 1 1-2-2.45V5l11-2v11.5a2.5 2.5 0 1 1-2-2.45V7.2L9 8.5z" fill="currentColor" />
        </svg>
        <span className="bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
    </>
  );
}
