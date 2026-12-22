"use client";

import { saveDateGoogleUrl, saveDateIcs } from "@/lib/invite";

/** Saves the celebration's days: Google Calendar by default; on Apple devices, an .ics file. */
export default function SaveDateButton({ days, couple, place: shown }: { days: string[]; couple: string; place: string }) {
  const place = shown.replace(/\s*\u00B7\s*/g, ", "); // "Zirakpur · Chandigarh" → "Zirakpur, Chandigarh"
  function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) return; // follow the Google link
    e.preventDefault();
    const blob = new Blob([saveDateIcs(days, couple, place, new Date())], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Save the date.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <a className="btn sd-btn" href={saveDateGoogleUrl(days, couple, place)} target="_blank" rel="noopener" onClick={onClick}>
      Add to calendar
    </a>
  );
}
