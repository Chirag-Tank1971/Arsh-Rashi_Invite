"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { DoorArt } from "./Decor";
import { emit, prefersReducedMotion } from "@/lib/invite";

/** Carved palace doors that cover the page until the guest taps the seal. */
export default function Gate({ monogram, logo }: { monogram: string; logo?: string }) {
  const [opened, setOpened] = useState(false);
  const [gone, setGone] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const touchY = useRef<number | null>(null);

  useEffect(() => {
    button.current?.focus({ preventScroll: true });
  }, []);

  function open() {
    if (opened) return;
    setOpened(true);
    const reduce = prefersReducedMotion();
    document.documentElement.dataset.opened = "true"; // unlocks scroll, starts the name reveal
    emit("open");
    setTimeout(() => {
      document.querySelector<HTMLElement>(".names")?.focus({ preventScroll: true });
    }, reduce ? 0 : 900);
    setTimeout(() => setGone(true), reduce ? 50 : 2200);
  }

  if (gone) return null;

  return (
    <div
      className={`gate${opened ? " open" : ""}`}
      onTouchStart={(e) => (touchY.current = e.touches[0].clientY)}
      onTouchEnd={(e) => {
        if (touchY.current !== null && touchY.current - e.changedTouches[0].clientY > 50) open();
        touchY.current = null;
      }}
    >
      <div className="door door-left">
        <DoorArt side="left" />
      </div>
      <div className="door door-right">
        <DoorArt side="right" />
      </div>
      <button
        ref={button}
        className={`seal${logo ? " seal-logo" : ""}`}
        type="button"
        aria-label="Open the invitation"
        onClick={open}
      >
        {logo ? (
          // already seal-sized (400 px), so it skips the image optimiser and shows with the doors
          <Image src={logo} alt="" width={400} height={400} preload unoptimized />
        ) : (
          <span className="seal-mono">{monogram}</span>
        )}
      </button>
      <p className="gate-hint" aria-hidden="true">
        Tap to open
      </p>
    </div>
  );
}
