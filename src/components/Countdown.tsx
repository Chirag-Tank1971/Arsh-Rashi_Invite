"use client";

import { useEffect, useState } from "react";

const LABELS = ["Days", "Hours", "Minutes", "Seconds"];

/**
 * Days, hours, minutes and seconds to the wedding, in four cards. Until the browser has read
 * the clock (and on the server) the cards show 00, so nothing jumps when the numbers arrive.
 */
export default function Countdown({ to }: { to: string }) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(to).getTime();
    if (Number.isNaN(target)) return;
    const tick = () => setLeft(Math.max(0, Math.floor((target - Date.now()) / 1000)));
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [to]);

  if (left === 0) return <p className="countdown-past">The celebrations have begun</p>;

  const s = left ?? 0;
  const values = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
  return (
    <div className="countdown" role="timer" aria-label="Time until the wedding">
      {values.map((n, i) => (
        <div className="countdown-card" key={LABELS[i]}>
          {/* keyed by value, so each new number mounts and plays its tick */}
          <b key={n}>{String(n).padStart(2, "0")}</b>
          <span>{LABELS[i]}</span>
        </div>
      ))}
    </div>
  );
}
