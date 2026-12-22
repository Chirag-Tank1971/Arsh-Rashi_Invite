"use client";

import { useEffect, useRef } from "react";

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
      ([e]) => {
        if (e.isIntersecting) {
          video.preload = "auto";
          video.play().catch(() => {}); // a phone in low-power mode may refuse; the still stays
        } else video.pause();
      },
      { rootMargin: "40% 0px" }, // start a little before it scrolls in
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
