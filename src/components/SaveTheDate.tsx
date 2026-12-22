import type { CSSProperties } from "react";
import Flourish from "@/components/Flourish";
import PlayOnView from "@/components/PlayOnView";
import RiseText, { riseEnd } from "@/components/RiseText";
import SaveDateButton from "@/components/SaveDateButton";
import { dayParts } from "@/lib/invite";

const WEEK = ["S", "M", "T", "W", "T", "F", "S"];
const TITLE_AT = 0.1, TITLE_STEP = 0.06;

/** A hand-drawn ring of gold ink, drawn around a day (pathLength 1, so CSS can draw it) */
function Ring() {
  return (
    <svg className="sd-ring" viewBox="0 0 60 50" aria-hidden="true">
      <path pathLength={1} d="M33 4C18 2 5 11 4 24C3 38 17 47 31 46C46 45 57 35 56 22C55 10 44 3 30 5C24 6 19 8 16 11" />
    </svg>
  );
}

/**
 * Save the date: the words rise letter by letter, then the month's calendar comes up in an
 * Ottoman-arched card, its days appear in a wave, and the celebration's days are ringed in gold
 * ink, one after the other. Then the dates, the place and the calendar button.
 * See ".save-date" in globals.css; the entrance is played by PlayOnView.
 */
export default function SaveTheDate({ title, days, place, couple }: {
  title: string; days: string[]; place: string; couple: string;
}) {
  const [y, m] = days[0].split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); // weekday of the 1st, Sunday = 0
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const marked = days.map((d) => Number(d.slice(8, 10)));
  const { monthYear } = dayParts(days[0]);
  const month = monthYear.split(" ")[0];
  const cells = [...Array(first).fill(0), ...Array.from({ length: count }, (_, i) => i + 1)];
  const titleEnd = riseEnd(title, TITLE_AT, TITLE_STEP);
  const dates = `${marked.join(" & ")} ${monthYear}`;

  return (
    <div className="sd" style={{ "--sd": `${titleEnd - 0.2}s` } as CSSProperties}>
      <h2 className="sd-title">
        <span className="sr-only">{title}</span>
        <RiseText as="span" text={title} className="sd-title-line" from={TITLE_AT} step={TITLE_STEP} />
      </h2>
      <Flourish id="sd" className="sd-flourish" />
      <div className="sd-card">
        <p className="sd-month">
          {month} <span>{y}</span>
        </p>
        <div className="sd-grid" role="img" aria-label={`Calendar for ${month} ${y}, with ${dates} circled`}>
          {WEEK.map((d, i) => (
            <span key={`w${i}`} className="sd-wd" aria-hidden="true">{d}</span>
          ))}
          {cells.map((d, i) => {
            const mark = marked.indexOf(d);
            return (
              <span
                key={i}
                className={`sd-day${mark >= 0 ? " sd-mark" : ""}`}
                style={{ "--i": i, "--k": mark } as CSSProperties}
                aria-hidden="true"
              >
                {d || ""}
                {mark >= 0 && <Ring />}
              </span>
            );
          })}
        </div>
      </div>
      <p className="sd-dates">{dates}</p>
      <p className="sd-place">{place}</p>
      <div className="sd-actions">
        <SaveDateButton days={days} couple={couple} place={place} />
      </div>
      <PlayOnView selector=".sd" threshold={0.35} />
    </div>
  );
}
