"use client";

import { useEffect, useRef, useState } from "react";
import { on, prefersReducedMotion } from "@/lib/invite";
import { setSfxMuted } from "@/lib/sfx";

/** How loud the song sits under the door, scroll and bell sounds. */
const VOLUME = 0.75;

/**
 * Tapping the seal counts as the gesture browsers need for audio: the player is unlocked
 * silently in that tap, and the song (and this button) only begins once the doors stand open,
 * fading in. Pausing it also mutes the sound effects, so there is one control for all sound.
 * (iPhones ignore volume changes made by a page, so there it simply starts at full level.)
 */
export default function MusicButton({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const wanted = useRef(false);
  const fade = useRef(0);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const play = () => a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));

    /** Ramp the volume from where it is to `to` over `ms`, after `delay`. */
    const fadeTo = (to: number, ms: number, delay = 0) => {
      cancelAnimationFrame(fade.current);
      const from = a.volume;
      let start = 0;
      const step = (now: number) => {
        if (!start) start = now + delay;
        const p = Math.min(1, Math.max(0, (now - start) / ms));
        a.volume = from + (to - from) * p * p * (3 - 2 * p); // smoothstep: no audible corners
        if (p < 1) fade.current = requestAnimationFrame(step);
      };
      fade.current = requestAnimationFrame(step);
    };

    let started = false;
    let startTimer = 0;
    const offOpen = on("open", () => {
      wanted.current = true;
      // Inside the tap: unlock the player silently (iPhones only allow audio to begin in a tap)
      // and let it start buffering while the doors swing. Nothing is heard yet.
      a.muted = true;
      a.play()
        .then(() => {
          if (!started) {
            a.pause();
            a.currentTime = 0;
          }
        })
        .catch(() => {});
      // Once the doors are fully open (their swing is 1.6s, see .door in globals.css): begin the song.
      startTimer = window.setTimeout(() => {
        started = true;
        setVisible(true);
        if (!wanted.current) return;
        a.muted = false;
        a.volume = 0;
        play();
        fadeTo(VOLUME, 2500);
      }, prefersReducedMotion() ? 100 : 1700);
    });
    const onVisibility = () => {
      if (document.hidden) a.pause();
      else if (wanted.current) play();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      offOpen();
      clearTimeout(startTimer);
      cancelAnimationFrame(fade.current);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  function toggle() {
    const a = audio.current;
    if (!a) return;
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
      {visible && (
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
      )}
    </>
  );
}
