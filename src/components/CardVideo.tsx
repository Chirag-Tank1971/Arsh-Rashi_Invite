"use client";

import { useEffect, useRef } from "react";

/** How much of a card must show for its video to play (1%) */
const SHOWING = 0.01;

/**
 * A function card's moving picture: a short silent loop (made from the card's GIF, about a
 * twentieth of its size), shown over its still. It loads and plays only while the card is on
 * screen, and pauses again off screen. With reduced motion it stays as the still.
 */
export default function CardVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        // the latest report: a quick scroll can deliver "came in" and "went out" together, and
        // going by the first one left videos playing long after their card had gone by
        const e = entries[entries.length - 1];
        // by how much shows, measured against the same line the observer reports at (SHOWING):
        // isIntersecting is true for a card that only touches the screen's edge, and the report
        // for a card leaving comes when a sliver is still showing
        if (e.intersectionRatio >= SHOWING) {
          video.preload = "auto";
          video.play().catch(() => {}); // a phone in low-power mode may refuse; the still stays
        } else video.pause();
      },
      // only while some of it is actually on screen: the cards are full-screen and touch each
      // other, so any margin kept the neighbours above and below playing too (three videos
      // decoding at once). At rest one plays; during a card turn, the two on screen.
      { threshold: SHOWING },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="picture-card"
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-label={label}
    />
  );
}
