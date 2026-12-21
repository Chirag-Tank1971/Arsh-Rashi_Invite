"use client";

import { useEffect, useState } from "react";

/** Mounted only in the browser (after the moon is scratched), so reading the clock is safe. */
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

  if (left === null) return null;
  if (left === 0) return <p className="countdown past">The celebrations have begun</p>;

  const units: [number, string][] = [
    [Math.floor(left / 86400), "days"],
    [Math.floor((left % 86400) / 3600), "hours"],
    [Math.floor((left % 3600) / 60), "minutes"],
    [left % 60, "seconds"],
  ];
  return (
    <div className="countdown" role="timer" aria-label="Time until the wedding">
      {units.map(([n, label]) => (
        <div key={label}>
          {/* keyed by value, so each new number mounts and plays its tick */}
          <b key={n}>{n}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
