"use client";

import { useEffect } from "react";
import { emit } from "@/lib/invite";

/**
 * The page opens straight onto the scroll, with no gate to tap through, but browsers only let
 * sound begin inside a tap. So the guest's first tap or key press anywhere sends "open": the song
 * fades in (MusicButton) and the sound effects are unlocked (Sfx). A swipe to scroll is not such a
 * gesture, so it is passed over; a tap on the music button is left to the button itself.
 */
const KINDS = ["pointerup", "touchend", "click", "keydown"] as const;

export default function FirstTap() {
  useEffect(() => {
    const off = () => KINDS.forEach((k) => window.removeEventListener(k, onGesture, true));
    function onGesture(e: Event) {
      if (navigator.userActivation && !navigator.userActivation.isActive) return; // a scroll, not a tap
      if (e.target instanceof Element && e.target.closest(".music")) return;
      off();
      emit("open");
    }
    KINDS.forEach((k) => window.addEventListener(k, onGesture, true));
    return off;
  }, []);

  return null;
}
