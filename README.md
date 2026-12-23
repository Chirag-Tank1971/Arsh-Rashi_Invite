# Rashi & Arsh — wedding invitation

A one-page Next.js invitation. A painted scroll in a garden, sealed with wax, unrolls as guests
scroll; under a hibiscus they scratch away is the date. Then one painted card for each function
(Mehendi, Cocktail, Haldi, Wedding), each with small movements of its own, and a closing
painting with sky lanterns.

## Change the details

Edit **`src/config/wedding.ts`** only: the scroll's wording, the save-the-date days, each event
(date, time, venue, address, Google Maps link, the wording on its card), the music, and the
closing. The gallery and the RSVP section stay hidden while `gallery` is empty and
`rsvp.whatsapp` is blank.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (fully static)
npm start
npm run lint
npm run typecheck
```

The scripts call Node directly because npm's Windows shims break on the `&` in this folder's path.

## Publish

Deploy to Vercel (or any Node host) and set `NEXT_PUBLIC_SITE_URL` to the live address, so link
previews find `public/preview-scroll.jpg`.

## Where things live

- `src/app/page.tsx`: the sections in order; `layout.tsx`: fonts and page metadata
- `src/app/globals.css`: the page, the hero scroll, the date reveal and the closing;
  `src/app/event-cards.css`: the function cards
- `src/components/`
  - `HeroScroll`, `ScrollRibbon`: the scroll, its seal and the "scroll down" button
  - `DateReveal`: the hibiscus to scratch away
  - `EventCard`, `CardLife`: a function's card, and its lanterns, trees, stars, smoke and petals
  - `SkyLanterns`, `Flourish`: the closing's lanterns and gold divider
  - `Backdrop`, `ScrollFx`, `Reveal`, `TextFx`, `SmoothScroll`: the ivory sky and the scroll effects
  - `MusicButton`, `Sfx`, `FirstTap`: the music and sounds, started by the guest's first tap
  - `CalendarButton`, `Rsvp`: "add to calendar" and the WhatsApp reply
- `src/lib/`: maps and calendar links (`invite.ts`), the sound effects (`sfx.ts`)
- `scripts/`: one-off image tools (sharp) that make the files in `public/` from the full-size
  originals in `assets-source/` (not in git: keep a backup of it); `mehendi-musicians.py`
  (Python: `pip install opencv-python numpy imageio-ffmpeg`) makes the drummers' clip on the
  mehendi card, and `hibiscus-rim.py` the date flower's rim as a line
  (`src/components/hibiscusRim.ts`), for the gold line that runs round it
