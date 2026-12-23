"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/invite";

/**
 * A silent looping clip laid on a card picture (image.life.video in wedding.ts). It loads and
 * plays only while its card is on screen (or nearly), and pauses once it is not, so the page
 * never spends data or battery on what cannot be seen. Until it plays, and with reduced motion,
 * its first frame (the poster) shows instead.
 */
export default function LifeVideo({ src, poster, style }: { src: string; poster: string; style: React.CSSProperties }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || prefersReducedMotion()) return;
    // (muted as a property too: phones only play a clip by itself when it is silent)
    v.muted = true;
    v.defaultMuted = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {}); // (refused, e.g. data saver: the poster stays)
        else v.pause();
      },
      { rootMargin: "25% 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      className="lf-video"
      style={style}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      disableRemotePlayback
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}
