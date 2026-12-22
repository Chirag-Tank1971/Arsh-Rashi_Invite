import Image from "next/image";
import type { EventTheme, WeddingEvent } from "@/config/wedding";
import { dayParts, formatTime, mapsUrl, ordinal } from "@/lib/invite";
import EventArt, { Divider, EventBackdrop } from "./EventArt";
import CalendarButton from "./CalendarButton";
import CardLife from "./CardLife";
import CardScene from "./CardScene";
import CardVideo from "./CardVideo";

const Icon = {
  calendar: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect pathLength={1} x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path pathLength={1} d="M3.5 10h17M8 3v4M16 3v4M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 16.5h2M11 16.5h2" />
    </svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle pathLength={1} cx="12" cy="12" r="8.5" />
      <path pathLength={1} d="M12 7v5l3.2 2" />
    </svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path pathLength={1} d="M12 21.5s7-6.3 7-11.6a7 7 0 1 0-14 0c0 5.3 7 11.6 7 11.6z" />
      <circle pathLength={1} cx="12" cy="9.8" r="2.4" />
    </svg>
  ),
};

/** Browser-bar colour for each page (matches the sky names in Backdrop). */
const SKY: Record<EventTheme, string> = {
  haldi: "gold", mehendi: "dawn", sangeet: "dusk", wedding: "sunset", reception: "dawn",
};

/** One function as its own full-page illustrated invitation. */
export default function EventCard({ ev, couple, index }: { ev: WeddingEvent; couple: string; index: number }) {
  const day = dayParts(ev.date);
  const headingId = `event-${index}`;

  if (ev.image) {
    // the paper colour laid over each line of the card's text (read here: in the .map callback
    // below, TypeScript no longer knows ev.image is set)
    const paper = ev.image.paper ?? ev.image.background ?? "#fbf4e9";
    const copy = ev.image.copy;
    const dayNum = Number(ev.date.slice(8, 10));
    // its time, or each part of the day's programme with its time
    const times = ev.schedule?.length
      ? ev.schedule.map(([what, when]) => `${what} · ${when}`)
      : [`${formatTime(ev.start)} onwards`];
    const actions = (
      <>
        <a className="btn btn-solid" href={mapsUrl(ev)} target="_blank" rel="noopener">
          Get directions
        </a>
        <CalendarButton event={ev} couple={couple} />
      </>
    );
    // each line of the written wording, in order, for the line-by-line entrance
    let n = 0;
    const line = () => ({ "--i": n++ }) as React.CSSProperties;
    // A finished card picture fills the page; the same picture, blurred, fills the sides on wide screens.
    return (
      <section
        className={`scene card card-picture${ev.image.scene ? " has-scene" : ""}`}
        data-sky={SKY[ev.theme]}
        aria-labelledby={headingId}
        style={
          {
            "--pic-bg": ev.image.background ?? "#f4dfc0",
            "--pic": `url(${ev.image.src})`,
            "--pic-aspect": ev.image.width / ev.image.height,
            "--scene-top": ev.image.scene?.top,
          } as React.CSSProperties
        }
      >
        {!copy && (
          <h2 className="sr-only" id={headingId}>
            {ev.name}
          </h2>
        )}
        <div className="picture-frame">
          {/* the picture and everything laid on it move together (hover zoom and tilt) */}
          <div className="picture-art">
            {ev.image.video ? (
              <CardVideo src={ev.image.video} poster={ev.image.src} label={ev.image.alt} />
            ) : (
              <Image
                className="picture-card"
                src={ev.image.src}
                width={ev.image.width}
                height={ev.image.height}
                alt={ev.image.alt}
                sizes="(max-width: 40rem) 100vw, 50svh"
              />
            )}
            {/* swinging lanterns, swaying trees, twinkling stars, smoke, petals (image.life) */}
            {ev.image.life && <CardLife life={ev.image.life} />}
            {ev.image.glows?.map(([x, y, size], i) => (
              <span
                key={i}
                className="picture-glow"
                aria-hidden="true"
                style={{ "--x": `${x}%`, "--y": `${y}%`, "--s": `${size}%`, "--i": i } as React.CSSProperties}
              />
            ))}
            {ev.image.scene && <CardScene scene={ev.image.scene} uid={`ev${index}`} />}
            {/* paper over each line of the card's text, wiped away line by line as if written in */}
            {ev.image.lines?.map(([t, b, l, r], i) => (
              <span
                key={`l${i}`}
                className="picture-line"
                aria-hidden="true"
                style={
                  {
                    "--t": (t - 0.5) / 100, "--b": (b + 0.5) / 100,
                    "--l": (l - 2) / 100, "--r": (r + 2) / 100,
                    "--i": i, "--paper": paper,
                  } as React.CSSProperties
                }
              />
            ))}
            {/* the wording, written over the picture's blank space (image.copy in wedding.ts) */}
            {copy && (
              <div className="picture-text">
                <div
                  className={`pt-box pt-${copy.tone}`}
                  style={
                    {
                      top: `${copy.box[0]}%`, bottom: `${100 - copy.box[1]}%`,
                      left: `${copy.box[2]}%`, right: `${100 - copy.box[3]}%`,
                      "--pt-accent": copy.accent, "--pt-scale": copy.scale ?? 1,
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
                  <h2 className="pt-line pt-title" id={headingId} style={line()}>{copy.title}</h2>
                  {ev.tagline && <p className="pt-line pt-tagline" style={line()}>{ev.tagline}</p>}
                  {times.map((t, i) => (
                    <p key={t} className={`pt-line pt-caps pt-time${i === 0 ? " pt-gap" : ""}`} style={line()}>{t}</p>
                  ))}
                  <p className="pt-line pt-caps pt-gap" style={line()}>Venue :-</p>
                  <p className="pt-line pt-caps" style={line()}>{ev.venue}</p>
                  {ev.address && <p className="pt-line pt-caps" style={line()}>{ev.address}</p>}
                  {/* the buttons follow the venue, so the wording and they can never overlap */}
                  <div className="picture-actions pt-actions">{actions}</div>
                </div>
              </div>
            )}
            <span className="picture-sheen" aria-hidden="true" />
          </div>
          {/* without written wording: in the card's own blank paper, between the details and the painting */}
          {!copy && (
            <div
              className="picture-actions"
              style={ev.image.actionsAt ? ({ "--at": ev.image.actionsAt / 100 } as React.CSSProperties) : undefined}
            >
              {actions}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className={`scene card card-${ev.theme}`} data-sky={SKY[ev.theme]} aria-labelledby={headingId}>
      <div className="card-panel" aria-hidden="true" />
      <EventBackdrop theme={ev.theme} uid={`ev${index}`} />
      <div className="card-stage">
        <EventArt theme={ev.theme} uid={`ev${index}`} />
        <div className="card-body">
        <p className="card-kicker">You are cordially invited to celebrate</p>
        <p className="card-couple script">{couple}&rsquo;s</p>
        <h2 className="card-event" id={headingId}>
          {ev.name}
        </h2>
        <Divider theme={ev.theme} />
        {ev.tagline && <p className="card-tagline">{ev.tagline}</p>}

        {ev.title && (
          <>
            <p className="card-kicker card-join">Join us for</p>
            <p className="card-title script">{ev.title}</p>
          </>
        )}
        <span className="card-rule" aria-hidden="true" />

        <dl className="card-info">
          <div>
            <dt>{Icon.calendar}<span className="sr-only">Date</span></dt>
            <dd>
              {day.weekday},<br />
              {day.day} {day.monthYear}
            </dd>
          </div>
          <div>
            <dt>{Icon.clock}<span className="sr-only">Time</span></dt>
            <dd>
              {formatTime(ev.start)}
              <br />
              onwards
            </dd>
          </div>
          <div>
            <dt>{Icon.pin}<span className="sr-only">Venue</span></dt>
            <dd>
              {ev.venue}
              <br />
              <span className="card-address">{ev.address}</span>
            </dd>
          </div>
        </dl>

        {ev.schedule?.length ? (
          <ul className="card-schedule">
            {ev.schedule.map(([what, when]) => (
              <li key={what}>
                <span>{what}</span>
                <span>{when}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {ev.hosts && (
          <p className="card-love script">
            <small>With love,</small>
            <br />
            {ev.hosts}
          </p>
        )}
        {ev.closingLine && <p className="card-closing">{ev.closingLine}</p>}
        {ev.dressCode && (
          <p className="card-dress">
            <span>Dress code</span>
            {ev.dressCode}
          </p>
        )}

        <div className="card-actions">
          <a className="btn btn-solid" href={mapsUrl(ev)} target="_blank" rel="noopener">
            Get directions
          </a>
          <CalendarButton event={ev} couple={couple} />
        </div>
        </div>
      </div>
    </section>
  );
}
