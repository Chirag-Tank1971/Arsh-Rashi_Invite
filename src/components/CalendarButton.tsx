"use client";

import type { WeddingEvent } from "@/config/wedding";
import { googleCalendarUrl, icsFile } from "@/lib/invite";

/** Google Calendar by default; on Apple devices, downloads an .ics file instead. */
export default function CalendarButton({ event, couple }: { event: WeddingEvent; couple: string }) {
  function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) return; // follow the Google link
    e.preventDefault();
    const blob = new Blob([icsFile(event, couple, new Date())], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.name}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <a className="btn" href={googleCalendarUrl(event, couple)} target="_blank" rel="noopener" onClick={onClick}>
      Add to calendar
    </a>
  );
}
