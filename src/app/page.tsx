import Image from "next/image";
import { Fragment } from "react";
import { wedding as W } from "@/config/wedding";
import { Diyas, OmMark, Palace, Toran } from "@/components/Decor";
import Backdrop from "@/components/Backdrop";
import EventCard from "@/components/EventCard";
import Rsvp from "@/components/Rsvp";
import MusicButton from "@/components/MusicButton";
import Reveal from "@/components/Reveal";
import Seam from "@/components/Seam";
import ScrollFx from "@/components/ScrollFx";
import HeroScroll from "@/components/HeroScroll";
import Jungle from "@/components/Jungle";
import Flourish from "@/components/Flourish";
import RaabtaScene from "@/components/RaabtaScene";
import SaveTheDate from "@/components/SaveTheDate";
import TurkishDecor, { TurkishArch } from "@/components/TurkishDecor";
import SmoothScroll from "@/components/SmoothScroll";
import CardSnap from "@/components/CardSnap";
import Sfx from "@/components/Sfx";
import { Signature, Words } from "@/components/TextFx";
import SkyLanterns from "@/components/SkyLanterns";
import ScrollThread from "@/components/ScrollThread";

export default function Invitation() {
  const couple = `${W.first} & ${W.second}`;

  return (
    <>
      <Backdrop />

      <main>
        {W.heroCard ? (
          <>
            {/* the opening: the names behind a wall of jungle that parts at a tap */}
            <section className="scene opening" data-sky="dawn">
              <TurkishDecor />
              <div className="op-intro">
                <TurkishArch />
                <span className="op-mono" role="img" aria-label={W.monogram} />
                <h1 className="names" tabIndex={-1}>
                  <span className="name name-1">{W.first}</span>
                  <span className="joiner">{W.joiner}</span>
                  <span className="name name-2">{W.second}</span>
                </h1>
                <p className="scroll-cue" aria-hidden="true">
                  Scroll down
                  <span />
                </p>
              </div>
              <Jungle />
            </section>
            {/* beneath it, the scroll: it unties and unrolls as it comes into view */}
            <section className="scene hero hero-scroll" data-sky="dusk">
              <HeroScroll text={W.heroCard.text} monogram={W.monogram} />
            </section>
            {/* #Raabta: the palace at the end of the path, the story written on its stones */}
            <section className="scene raabta" data-sky="dawn" aria-label={`${W.closing.hashtag}: ${W.storyLine}`}>
              <RaabtaScene tag={W.closing.hashtag} line={W.storyLine} />
            </section>
            {/* save the date: the month's calendar with the celebration's days ringed in gold */}
            <section className="scene save-date" data-sky="dawn">
              <SaveTheDate {...W.saveTheDate} couple={couple} />
            </section>
          </>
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
          {W.logo && (
            <Image className="closing-logo" src={W.logo} alt={`${couple} monogram, ${W.closing.hashtag}`} width={600} height={600} sizes="16rem" />
          )}
          <Flourish id="closing" className="closing-flourish" />
          <p className="display closing-with fx-shine">
            <Words text="With love" />
          </p>
          <p className="closing-from script">
            <Signature text={W.closing.from} />
          </p>
          {W.closing.hashtag && !W.logo && <p className="hashtag">{W.closing.hashtag}</p>}
          <SkyLanterns />
          <Palace id="closing" />
          <Diyas />
        </section>
      </main>

      <ScrollThread />
      {W.music && <MusicButton src={W.music} />}
      <Reveal />
      <ScrollFx />
      <SmoothScroll />
      <CardSnap />
      <Sfx />
    </>
  );
}
