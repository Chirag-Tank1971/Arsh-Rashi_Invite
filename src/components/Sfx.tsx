"use client";

import { useEffect } from "react";
import { on } from "@/lib/invite";
import { bellSound, haptic, unlockAudio } from "@/lib/sfx";

/**
 * Sound and touch for the big moments. Browsers only let sound begin inside a tap, so the guest's
 * first tap ("open", see FirstTap.tsx) unlocks it; the bell then rings when the date is revealed.
 */
export default function Sfx() {
  useEffect(() => {
    const offOpen = on("open", () => {
      unlockAudio();
    });
    const offDate = on("date", () => {
      if (unlockAudio()) bellSound();
      haptic([25, 70, 35]);
    });

    return () => {
      offOpen();
      offDate();
    };
  }, []);

  return null;
}
