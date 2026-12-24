import Image from "next/image";
import type { EventTheme, WeddingEvent } from "@/config/wedding";
import { dayParts, formatTime, mapsUrl, ordinal } from "@/lib/invite";
import CalendarButton from "./CalendarButton";
import CardLife from "./CardLife";

/** Browser-bar colour for each page (matches the sky names in Backdrop). */
const SKY: Record<EventTheme, string> = {
  haldi: "gold", mehendi: "dawn", sangeet: "dusk", wedding: "sunset", reception: "dawn",
};

/**
 * One function as its own full-page invitation: its painted card picture fills the page (the
 * same picture, blurred, fills the sides on wide screens), with the wording written over the
 * picture's blank space and small movements laid on it (CardLife).
 */
export default function EventCard({ ev, couple, index }: { ev: WeddingEvent; couple: string; index: number }) {
  const day = dayParts(ev.date);
  const headingId = `event-${index}`;
  const { image } = ev;
  const { copy } = image;
  const dayNum = Number(ev.date.slice(8, 10));
  // its time, or each part of the day's programme with its time
  const times = ev.schedule?.length
    ? ev.schedule.map((part) => part.filter(Boolean).join(" · "))
    : [`${formatTime(ev.start)} onwards`];
  // the programme's last part is the one at the venue: it stands apart from the parts before it,
  // right over the venue
  const atVenue = times.length > 1 ? times.length - 1 : -1;
  // each line of the written wording, in order, for the line-by-line entrance
  let n = 0;
  const line = () => ({ "--i": n++ }) as React.CSSProperties;
  return (
    <section
      className="scene card card-picture"
      data-sky={SKY[ev.theme]}
      aria-labelledby={headingId}
      style={
        {
          "--pic-bg": image.background ?? "#f4dfc0",
          "--pic": `url(${image.src})`,
          "--pic-aspect": image.width / image.height,
          // the top of the wording, as a share of the picture: kept clear of the frame's top fade
          // however the screen crops the picture (--top in event-cards.css)
          "--pt-top": copy.box[0] / 100,
        } as React.CSSProperties
      }
    >
      <div className="picture-frame">
        {/* the picture and everything laid on it move together (hover zoom and tilt) */}
        <div className="picture-art">
          <Image
            className="picture-card"
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            sizes="(max-width: 40rem) 100vw, 50svh"
          />
          {/* swinging lanterns, swaying trees, twinkling stars, smoke, petals (image.life) */}
          {image.life && <CardLife life={image.life} />}
          {/* the wording, written over the picture's blank space (image.copy in wedding.ts) */}
          <div className="picture-text">
            <div
              className={`pt-box pt-${copy.tone}`}
              style={
                {
                  top: `${copy.box[0]}%`, bottom: `${100 - copy.box[1]}%`,
                  left: `${copy.box[2]}%`, right: `${100 - copy.box[3]}%`,
                  "--pt-accent": copy.accent, "--pt-scale": copy.scale ?? 1,
                  ...(copy.buttonGap && { "--pt-btn-gap": `${copy.buttonGap}em` }),
                } as React.CSSProperties
              }
            >
              {/* as on the printed card: the day in script, the month, the function, its time
                  and the venue (from the event itself) */}
              <p className="pt-line pt-day" style={line()}>
                {dayNum}
                <span className="pt-ord">{ordinal(dayNum)}</span>
              </p>
              <p className="pt-line pt-caps pt-month" style={line()}>{day.monthYear}</p>
              <h2 className="pt-line pt-title" id={headingId} style={line()}>
                {/* a capital A in the script whose A reads as one (.pt-a) */}
                {copy.title.split(/(A)/).map((s, i) => (s === "A" ? <span key={i} className="pt-a">A</span> : s))}
              </h2>
              {ev.tagline && <p className="pt-line pt-tagline" style={line()}>{ev.tagline}</p>}
              {times.map((t, i) => (
                <p key={t} className={`pt-line pt-caps pt-time${i === 0 || i === atVenue ? " pt-gap" : ""}`} style={line()}>{t}</p>
              ))}
              <p className={`pt-line pt-caps${atVenue < 0 ? " pt-gap" : ""}`} style={line()}>Venue :-</p>
              <p className="pt-line pt-caps" style={line()}>{ev.venue}</p>
              {ev.address && <p className="pt-line pt-caps" style={line()}>{ev.address}</p>}
              {/* the buttons follow the venue, so the wording and they can never overlap */}
              <div className="picture-actions pt-actions">
                <a className="btn btn-solid" href={mapsUrl(ev)} target="_blank" rel="noopener">
                  Get directions
                </a>
                <CalendarButton event={ev} couple={couple} />
              </div>
            </div>
          </div>
          <span className="picture-sheen" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
