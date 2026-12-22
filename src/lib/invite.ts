import type { WeddingEvent } from "@/config/wedding";

/** True for empty values or ones still holding a [placeholder]. */
export const isPlaceholder = (s?: string) => !s || /\[.*\]/.test(s);

/** "st", "nd", "rd" or "th" for a day of the month */
export const ordinal = (n: number) =>
  n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th";
const ord = (n: number) => n + ordinal(n);

/** A wall-clock time in India as a Date. */
export const ist = (date: string, time = "12:00") => new Date(`${date}T${time}:00+05:30`);

/** { weekday: "Saturday", day: "8th", monthYear: "November 2027" } */
export function dayParts(date: string) {
  const d = ist(date);
  const tz = { timeZone: "Asia/Kolkata" } as const;
  return {
    weekday: d.toLocaleDateString("en-IN", { ...tz, weekday: "long" }),
    day: ord(Number(date.slice(8, 10))),
    monthYear: `${d.toLocaleDateString("en-IN", { ...tz, month: "long" })} ${date.slice(0, 4)}`,
  };
}

export function formatDay(date: string) {
  const p = dayParts(date);
  return `${p.weekday}, ${p.day} ${p.monthYear}`;
}

export function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

export function eventRange(ev: WeddingEvent): [Date, Date] {
  const s = ist(ev.date, ev.start);
  let e = ev.end ? ist(ev.date, ev.end) : new Date(s.getTime() + 3 * 3600e3);
  if (e <= s) e = new Date(e.getTime() + 24 * 3600e3); // ends after midnight
  return [s, e];
}

export const mapsUrl = (ev: WeddingEvent) =>
  ev.mapsUrl ||
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${ev.venue}, ${ev.address}`)}`;

const where = (ev: WeddingEvent) =>
  [ev.venue, ev.address].filter((x) => !isPlaceholder(x)).join(", ");

export const calendarTitle = (ev: WeddingEvent, couple: string) => `${ev.name} – ${couple}'s wedding`;

export function googleCalendarUrl(ev: WeddingEvent, couple: string) {
  const [s, e] = eventRange(ev);
  const local = (d: Date) =>
    new Date(d.getTime() + 5.5 * 3600e3).toISOString().replace(/[-:]/g, "").slice(0, 15);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: calendarTitle(ev, couple),
    dates: `${local(s)}/${local(e)}`,
    ctz: "Asia/Kolkata",
    location: where(ev),
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

/** .ics file for Apple Calendar / Outlook. `now` is passed in so callers stay pure. */
export function icsFile(ev: WeddingEvent, couple: string, now: Date) {
  const [s, e] = eventRange(ev);
  const utc = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (t: string) => t.replace(/([,;\\])/g, "\\$1");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invite//EN",
    "BEGIN:VEVENT",
    `UID:${utc(s)}-${ev.name.replace(/\W/g, "")}@invite`,
    `DTSTAMP:${utc(now)}`,
    `DTSTART:${utc(s)}`,
    `DTEND:${utc(e)}`,
    `SUMMARY:${esc(calendarTitle(ev, couple))}`,
    `LOCATION:${esc(where(ev))}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/* --- the save-the-date: the whole celebration as one all-day entry across its days --- */
const ymd = (date: string) => date.replace(/-/g, "");
const dayAfter = (date: string) => new Date(Date.parse(`${date}T00:00:00Z`) + 864e5).toISOString().slice(0, 10);
export const saveDateTitle = (couple: string) => `${couple}'s wedding celebrations`;

export function saveDateGoogleUrl(days: string[], couple: string, place: string) {
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: saveDateTitle(couple),
    dates: `${ymd(days[0])}/${ymd(dayAfter(days[days.length - 1]))}`,
    ctz: "Asia/Kolkata",
    location: place,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function saveDateIcs(days: string[], couple: string, place: string, now: Date) {
  const esc = (t: string) => t.replace(/([,;\\])/g, "\\$1");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invite//EN",
    "BEGIN:VEVENT",
    `UID:${ymd(days[0])}-save-the-date@invite`,
    `DTSTAMP:${now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
    `DTSTART;VALUE=DATE:${ymd(days[0])}`,
    `DTEND;VALUE=DATE:${ymd(dayAfter(days[days.length - 1]))}`,
    `SUMMARY:${esc(saveDateTitle(couple))}`,
    `LOCATION:${esc(place)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/* --- tiny event bus between the client pieces (doors → music, petals) --- */
// shower: the date is revealed; its detail is the heart's centre (px from the top of the screen)
type InviteEvent = "open" | "petals" | "shower" | "date";
export const emit = (name: InviteEvent, detail?: number) =>
  window.dispatchEvent(new CustomEvent(`invite:${name}`, { detail }));
export function on(name: InviteEvent, fn: (detail?: number) => void) {
  const h = (e: Event) => fn((e as CustomEvent<number | undefined>).detail);
  window.addEventListener(`invite:${name}`, h);
  return () => window.removeEventListener(`invite:${name}`, h);
}

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
