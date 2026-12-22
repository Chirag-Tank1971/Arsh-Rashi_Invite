"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { on, prefersReducedMotion } from "@/lib/invite";

/**
 * The ribbon and wax seal on the closed hero scroll. The invitation is opened by the jungle
 * (Jungle.tsx); the scroll waits below it, tied. Once it is well in view (or tapped) the ribbon
 * slips off and the seal lifts, and the scroll unrolls: .scroll[data-unrolled] (the rollers part,
 * then the quill writes, ScrollPen). See "the ribbon and the wax seal" in globals.css.
 */
export default function ScrollRibbon() {
  const [untied, setUntied] = useState(false);
  const [gone, setGone] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const done = useRef(false);

  function untie() {
    if (done.current) return;
    done.current = true;
    setUntied(true);
    const scroll = button.current?.closest<HTMLElement>(".scroll");
    if (scroll) scroll.dataset.unrolled = "";
    setTimeout(() => setGone(true), prefersReducedMotion() ? 50 : 1300);
  }
  const untieRef = useRef(untie);
  useEffect(() => {
    untieRef.current = untie;
  });

  useEffect(() => {
    const scroll = button.current?.closest<HTMLElement>(".scroll");
    if (!scroll) return;
    let io: IntersectionObserver | undefined;
    // only once the invitation is open: then as soon as most of the scroll is on screen
    const watch = () => {
      io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            io?.disconnect();
            untieRef.current();
          }
        },
        { threshold: 0.55 },
      );
      io.observe(scroll);
    };
    let off: (() => void) | undefined;
    if (document.documentElement.hasAttribute("data-opened")) watch();
    else off = on("open", watch);
    return () => {
      off?.();
      io?.disconnect();
    };
  }, []);

  if (gone) return null;

  return (
    <button
      ref={button}
      type="button"
      className={`hs-tie${untied ? " untied" : ""}`}
      aria-label="Untie the ribbon to open the scroll"
      onClick={untie}
    >
      <span className="hs-bow">
        <Image src="/scroll/hs-bow.webp" width={620} height={232} alt="" sizes="70vw" />
      </span>
      <span className="hs-seal">
        <Image src="/scroll/hs-seal.webp" width={240} height={207} alt="" sizes="30vw" />
      </span>
    </button>
  );
}
