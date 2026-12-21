"use client";

import { useEffect, useRef, useState } from "react";
import { on } from "@/lib/invite";

/** Appears once the doors open; tapping the seal counts as the gesture browsers need for audio. */
export default function MusicButton({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const wanted = useRef(false);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const play = () => a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    const offOpen = on("open", () => {
      setVisible(true);
      wanted.current = true;
      play();
    });
    const onVisibility = () => {
      if (document.hidden) a.pause();
      else if (wanted.current) play();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      offOpen();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  function toggle() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      wanted.current = true;
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      wanted.current = false;
      a.pause();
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
