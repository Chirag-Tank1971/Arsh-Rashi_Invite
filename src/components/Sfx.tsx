"use client";

import { useEffect } from "react";
import { on, prefersReducedMotion } from "@/lib/invite";
import { bellSound, doorSound, haptic, unlockAudio, unrollSound } from "@/lib/sfx";

/**
 * Sound and touch for the big moments. Timings follow the CSS:
 * doors swing for ~1.5s (globals.css .door), the scroll unrolls 1.1s after opening for 3.4s.
 */
export default function Sfx() {
  useEffect(() => {
    const timers: number[] = [];
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

    // "open" is sent from inside the seal's tap, which is what lets the audio start
    const offOpen = on("open", () => {
      const sound = unlockAudio();
      const still = prefersReducedMotion();
      haptic(15); // the seal gives under the finger
      if (sound) doorSound(0.05);
      later(1500, () => haptic(35)); // the doors come to rest
      if (document.querySelector(".hero-scroll .scroll") && !still) {
        if (sound) unrollSound(1.1, 3.4);
        later(4450, () => haptic(12)); // the rod knocks to a stop
      }
    });
    const offDate = on("date", () => {
      if (unlockAudio()) bellSound();
      haptic([25, 70, 35]);
    });

    return () => {
      offOpen();
      offDate();
      timers.forEach(clearTimeout);
    };
  }, []);

  return null;
}
