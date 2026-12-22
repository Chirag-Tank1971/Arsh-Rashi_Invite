import Image from "next/image";
import { Fragment } from "react";
import { wedding as W } from "@/config/wedding";
import { OmMark, Palace, Toran } from "@/components/Decor";
import Backdrop from "@/components/Backdrop";
import EventCard from "@/components/EventCard";
import Rsvp from "@/components/Rsvp";
import MusicButton from "@/components/MusicButton";
import Reveal from "@/components/Reveal";
import Seam from "@/components/Seam";
import ScrollFx from "@/components/ScrollFx";
import HeroScroll from "@/components/HeroScroll";
import Flourish from "@/components/Flourish";
import FirstTap from "@/components/FirstTap";
import DateReveal from "@/components/DateReveal";
import SmoothScroll from "@/components/SmoothScroll";
import Sfx from "@/components/Sfx";
import { Words } from "@/components/TextFx";
import SkyLanterns from "@/components/SkyLanterns";

export default function Invitation() {
  const couple = `${W.first} & ${W.second}`;

  return (
    <>
      <Backdrop />

      <main>
        {W.heroCard ? (
          /* the first screen: the scroll, filling the screen; it unties and unrolls as you scroll */
          <section className="scene hero hero-scroll" data-sky="dusk">
            <HeroScroll text={W.heroCard.text} />
          </section>
        ) : (
          <section className="scene hero" data-sky="dusk">
            <Toran />
            <OmMark />
            <p className="invocation" lang="sa">
              {W.invocation}
            </p>
            {W.mantra.length > 0 && (
              <p className="mantra" lang="sa">
                {W.mantra.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </p>
            )}
            <h1 className="names" tabIndex={-1}>
              <span className="name name-1">{W.first}</span>
              <span className="joiner">{W.joiner}</span>
              <span className="name name-2">{W.second}</span>
            </h1>
            <p className="scroll-cue" aria-hidden="true">
              Scroll to begin
              <span />
            </p>
            <Palace id="hero" />
          </section>
        )}
        <Seam art={W.seams.hero} />

        {/* the hosts and parents are written on the scroll; spell them out only without it */}
        {!W.heroCard && (
          <section className="scene invitation" data-sky="dusk">
            <p className="hosts">{W.hosts}</p>
            <p className="pair script" aria-hidden="true">
              {W.first}
              <br />
              <small>{W.joiner}</small>
              <br />
              {W.second}
            </p>
            <p className="parents">{W.secondParents}</p>
          </section>
        )}
        <Seam art={W.seams.invitation} />

        <Seam art={W.seams.blessing} />

        <Seam art={W.seams.moon} />

        {/* the date, kept back until asked: at a tap two dervishes whirl apart and the days appear */}
        <section className="scene reveal-date" data-sky="gold">
          <DateReveal title={W.saveTheDate.title} days={W.saveTheDate.days} />
        </section>

        {W.events.map((ev, i) => (
          <Fragment key={ev.name}>
            <EventCard ev={ev} couple={couple} index={i} />
            <Seam art={ev.seamAfter} />
          </Fragment>
        ))}

        {W.gallery.length > 0 && (
          <section className="scene gallery" data-sky="day">
            <h2 className="display section-title fx-shine">
              <Words text="Moments" />
            </h2>
            <div className="gallery-strip">
              {W.gallery.map((g) => (
                <figure key={g.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- arch-cropped photos, sizes vary */}
                  <img src={g.src} alt={g.alt} loading="lazy" />
                </figure>
              ))}
            </div>
          </section>
        )}

        {W.rsvp.whatsapp && (
          <section className="scene rsvp" data-sky="gold">
            <h2 className="display section-title fx-shine">
              <Words text="Will you join us?" />
            </h2>
            <Rsvp
              whatsapp={W.rsvp.whatsapp}
              replyBy={W.rsvp.replyBy}
              couple={couple}
              eventNames={W.events.map((e) => e.name)}
            />
          </section>
        )}
        {W.rsvp.whatsapp && <Seam art={W.seams.rsvp} />}

        <section className="scene closing" data-sky="sunset">
          {/* the couple driving away at sunset: its sky fades up into the page, the words sit in it */}
          <div className="closing-paint" aria-hidden="true">
            <Image src="/closing/just-married.webp" alt="" fill sizes="(min-width: 40rem) 47vh, 100vw" />
          </div>
          <SkyLanterns />
          {W.logo && (
            <Image className="closing-logo" src={W.logo} alt={`${couple} monogram, ${W.closing.hashtag}`} width={600} height={600} sizes="16rem" />
          )}
          <Flourish id="closing" className="closing-flourish" />
          {/* plain words that simply fade in (Reveal.tsx; see "closing" in globals.css) */}
          <p className="display closing-with">With love</p>
          <p className="closing-from">{W.closing.from}</p>
          {W.closing.hashtag && !W.logo && <p className="hashtag">{W.closing.hashtag}</p>}
        </section>
      </main>

      <FirstTap />
      {W.music && <MusicButton src={W.music} />}
      <Reveal />
      <ScrollFx />
      <SmoothScroll />
      <Sfx />
    </>
  );
}
