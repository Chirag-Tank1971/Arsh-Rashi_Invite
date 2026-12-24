import Image from "next/image";
import { wedding as W } from "@/config/wedding";
import Backdrop from "@/components/Backdrop";
import EventCard from "@/components/EventCard";
import Rsvp from "@/components/Rsvp";
import MusicButton from "@/components/MusicButton";
import Reveal from "@/components/Reveal";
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
        {/* the first screen: the scroll, filling the screen; it unties and unrolls as you scroll */}
        <section className="scene hero hero-scroll" data-sky="dusk">
          <HeroScroll text={W.heroCard.text} />
        </section>

        {/* the date, kept back until asked: the guest scratches an olive hibiscus away to find it */}
        <section className="scene reveal-date" data-sky="gold">
          <DateReveal title={W.saveTheDate.title} days={W.saveTheDate.days} />
        </section>

        {W.events.map((ev, i) => (
          <EventCard key={ev.name} ev={ev} couple={couple} index={i} />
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

        <section className="scene closing" data-sky="sunset">
          {/* the couple driving away at sunset: its sky fades up into the page, the words sit in it */}
          <div className="closing-paint" aria-hidden="true">
            <Image src="/closing/just-married.webp" alt="" fill sizes="(min-width: 40rem) 47vh, 100vw" />
          </div>
          <SkyLanterns />
          {W.logo && (
            <Image className="closing-logo" src={W.logo} alt={`${couple} monogram, ${W.closing.hashtag}`} width={600} height={600} sizes="10rem" />
          )}
          <Flourish id="closing" className="closing-flourish" />
          {/* plain words that simply fade in (Reveal.tsx; see "closing" in globals.css) */}
          <p className="display closing-with">With love</p>
          <p className="closing-from">{W.closing.from}</p>
          {W.closing.rsvp && (
            <p className="closing-from closing-rsvp">
              <span>RSVP</span>
              {W.closing.rsvp}
            </p>
          )}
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
