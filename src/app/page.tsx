import Image from "next/image";
import { Fragment } from "react";
import { wedding as W } from "@/config/wedding";
import { Diyas, OmMark, Palace, Toran } from "@/components/Decor";
import Backdrop from "@/components/Backdrop";
import Gate from "@/components/Gate";
import MoonScratch from "@/components/MoonScratch";
import EventCard from "@/components/EventCard";
import Rsvp from "@/components/Rsvp";
import MusicButton from "@/components/MusicButton";
import Reveal from "@/components/Reveal";
import Seam from "@/components/Seam";
import ScrollFx from "@/components/ScrollFx";
import HeroScroll from "@/components/HeroScroll";
import SmoothScroll from "@/components/SmoothScroll";
import Sfx from "@/components/Sfx";

export default function Invitation() {
  const couple = `${W.first} & ${W.second}`;

  return (
    <>
      <Backdrop />
      <Gate monogram={W.monogram} logo={W.sealLogo ?? W.logo} />

      <main>
        {W.heroCard ? (
          <section className="scene hero hero-scroll" data-sky="dusk">
            <h1 className="names sr-only" tabIndex={-1}>
              {W.first} {W.joiner} {W.second}
            </h1>
            <HeroScroll card={W.heroCard} charm={W.emblem} />
            <p className="scroll-cue" aria-hidden="true">
              Scroll to begin
              <span />
            </p>
            <Palace id="hero" />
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

        <section className="scene blessing" data-sky="night">
          <p className="shloka" lang="sa">
            {W.blessing.sanskrit.map((line, i) => (
              <span key={i}>
                {line}
                <br />
              </span>
            ))}
          </p>
          <p className="shloka-en">{W.blessing.english}</p>
        </section>
        <Seam art={W.seams.blessing} />

        <section className="scene moon" data-sky="night">
          <h2 className="display moon-title">Scratch the heart to reveal the date</h2>
          <MoonScratch dateText={W.dateText} countdownTo={W.countdownTo} />
        </section>
        <Seam art={W.seams.moon} />

        {W.events.map((ev, i) => (
          <Fragment key={ev.name}>
            <EventCard ev={ev} couple={couple} index={i} />
            <Seam art={ev.seamAfter} />
          </Fragment>
        ))}

        {W.gallery.length > 0 && (
          <section className="scene gallery" data-sky="day">
            <h2 className="display section-title">Moments</h2>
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
            <h2 className="display section-title">Will you join us?</h2>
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
          {W.logo && (
            <Image className="closing-logo" src={W.logo} alt={`${couple} monogram, ${W.closing.hashtag}`} width={600} height={600} sizes="16rem" />
          )}
          <p className="display closing-with">With love</p>
          <p className="closing-from script">{W.closing.from}</p>
          {W.closing.hashtag && !W.logo && <p className="hashtag">{W.closing.hashtag}</p>}
          <Palace id="closing" />
          <Diyas />
        </section>
      </main>

      {W.music && <MusicButton src={W.music} />}
      <Reveal />
      <ScrollFx />
      <SmoothScroll />
      <Sfx />
    </>
  );
}
