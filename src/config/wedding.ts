/* ------------------------------------------------------------------
   WEDDING DETAILS — edit only this file.
   Everything in [square brackets] is a placeholder to replace.
   Dates:  "YYYY-MM-DD"      Times: 24-hour "HH:MM" (Indian time)
   ------------------------------------------------------------------ */

export type EventTheme = "haldi" | "mehendi" | "sangeet" | "wedding" | "reception";

export interface WeddingEvent {
  name: string;
  /** Sets the page's sky colour as the card scrolls by (EventCard.tsx) */
  theme: EventTheme;
  date: string;
  start: string;
  /** Used only for "Add to calendar" */
  end?: string;
  venue: string;
  address: string;
  /** Paste a Google Maps link, or leave empty to search the address */
  mapsUrl?: string;
  /** Italic line under the function's name */
  tagline?: string;
  /** Timings within the day, shown instead of the start time, e.g. ["Pheras", "4:30 PM"], with
   *  its own place if it has one: ["Sehrabandi", "5:00 PM", "Holiday Inn"]. "\n" breaks a long line */
  schedule?: [what: string, when?: string, where?: string][];
  /**
   * The card: a painted picture without words (in /public) filling the page, the wording written
   * over its blank space. `alt` describes the painting for screen readers.
   */
  image: {
    src: string; width: number; height: number; alt: string; background?: string;
    /** Small movements on the picture: lanterns, trees, stars, smoke, petals (components/CardLife.tsx) */
    life?: CardLife;
    /** The card's wording, written over the picture's blank space as text */
    copy: CardCopy;
  };
}

/** The wording laid over a card picture's blank space (components/EventCard.tsx). */
export interface CardCopy {
  /** The clear space to write in, in % of the picture: [top, bottom, left, right] edges. The
   *  wording starts at its top edge and runs down, the buttons right after the venue. */
  box: [number, number, number, number];
  /** "dark" ink on a pale picture (a paper-coloured halo), or "light" ink on a dark one */
  tone: "dark" | "light";
  /** The colour all the wording is written in */
  accent: string;
  /** Text size, 1 = normal; smaller for a tight space */
  scale?: number;
  /** Room between the venue and the buttons, 3.4 if left out; more slides the buttons down */
  buttonGap?: number;
  /** The function's name, in script. The line under it, the day, month, time (or the schedule)
   *  and the venue are written from the event's own tagline, date, start, schedule, venue and
   *  address. */
  title: string;
}

/**
 * Small movements laid on a card picture (components/CardLife.tsx). Every position is in % of
 * the picture: area is [x, y, width, height]. The pictures of the parts that move are cut from
 * the card by scripts/card-life.cjs, which also prints these values.
 */
export interface CardLife {
  /** The wall behind the swinging parts, painted in, so they never show twice */
  wall?: { src: string; area: [number, number, number, number] };
  /** Lanterns lifted out of the picture that swing on their chains: about `pivot` (in % of
   *  their own area), `deg` each way, there and back in twice `dur` seconds */
  swing?: { src: string; area: [number, number, number, number]; pivot: [number, number]; deg: number; dur: number }[];
  /** Trees that sway in a breeze: their tops swing `amp` (% of the picture's width) each way,
   *  their feet stay put */
  sway?: { src: string; area: [number, number, number, number]; amp: number; dur: number }[];
  /** The painted stars, twinkling now and then: [x, y, size] (size in % of the width) */
  stars?: [number, number, number][];
  /** Stage smoke rolling in from both sides, low down: its wisps (three, one under another) and
   *  the band it fills, [top, bottom]; `thick` (0 to 1, 1 if left out) thins it */
  smoke?: { src: string; band: [number, number]; thick?: number };
  /** Petals drifting down over the whole picture, in this colour */
  petals?: string;
  /** Marigolds showering from trees: flowers and loose petals cut from the picture, side by side
   *  in one strip (`flowers` whole ones, then `petals` petals; each drawing `size` % of the
   *  picture's width). They set off from anywhere in a tree's `from` area ([x, y, width, height])
   *  and fall `fall` % of the picture's height, drifting in toward the middle. */
  marigolds?: {
    src: string; flowers: number; petals: number; size: number;
    from: [number, number, number, number][]; fall: number;
  };
  /** A silent looping clip of one patch of the picture (`area`) with something alive in it, such
   *  as musicians playing behind the girls; `mask` shows only them, so the rest is always the
   *  picture itself, and `poster` (its first frame) stands in until it plays and with reduced
   *  motion. Made by scripts/mehendi-musicians.py. */
  video?: { src: string; poster: string; mask: string; area: [number, number, number, number] };
}

/** The wording on the hero scroll, top to bottom, shown exactly as written here (capitals
 *  included). Where a value is a list, each entry is a line of its own. */
export interface ScrollText {
  /** Devanagari lines under Ganesh ji (an empty list shows none) */
  invocation: string[];
  hosts: string;
  request: string[];
  occasion: string;
  relation: string;
  groom: string;
  /** under the groom's name: his grandparents. A line still holding a [placeholder] is not shown */
  elders: string[];
  joiner: string;
  bride: string;
  brideParents: string;
  hashtag: string;
}

export interface WeddingConfig {
  /** Names as they appear on the invite (this is the groom's side's invite, so his is first) */
  first: string;
  second: string;
  /** Monogram logo in /public, shown at the end */
  logo: string;
  /** The invitation, written on the painted scroll that fills the first screen (HeroScroll.tsx) */
  heroCard: { text: ScrollText };
  /** The date reveal: its heading, and the days written under the scratched flower */
  saveTheDate: { title: string; days: string[] };
  events: WeddingEvent[];
  gallery: { src: string; alt: string }[];
  rsvp: {
    /** WhatsApp number with country code, digits only, e.g. "919876543210". Empty hides RSVP. */
    whatsapp: string;
    replyBy: string;
  };
  /** `from`: the families, a line each; `rsvp`: the name under the gold "RSVP" (empty hides it) */
  closing: { from: string; rsvp: string; hashtag: string };
  /** File in /public, e.g. "/music.mp3". Empty hides the music button. */
  music: string;
  /** Link-preview image in /public, 1200×630 */
  previewImage: string;
}

export const wedding: WeddingConfig = {
  first: "Arsh",
  second: "Rashi",
  logo: "/raabta-watercolour.webp", // from assets-source/raabta-logo.png
  // written on the garden scroll (public/scroll, from assets-source/scroll-v3)
  heroCard: {
    text: {
      invocation: ["।। श्री गणेशाय नमः ।।"],
      hosts: "MEGHNA & SANJAY MURADIA",
      request: ["warmly invite you to grace", "the auspicious occasion of the"],
      occasion: "WEDDING CEREMONY",
      relation: "of their beloved son",
      groom: "Arsh",
      elders: ["(G/SO LT SMT. KAMLESH MURADIA", "&", "LT SH. SUDERSHAN KUMAR MURADIA)"],
      joiner: "with",
      bride: "Rashi",
      brideParents: "(D/O BHAVNA & ATUL SEHGAL)",
      hashtag: "#RAabta",
    },
  },

  saveTheDate: { title: "Save the Date", days: ["2027-02-19", "2027-02-20"] },

  // Start times as given by the family; end times are estimates (used only for 'Add to calendar').
  events: [
    {
      name: "Mehendi",
      theme: "mehendi",
      date: "2027-02-19",
      start: "12:00",
      end: "16:00",
      venue: "Backlawn, Park Plaza",
      address: "Zirakpur",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Park+Plaza%2C+Chandigarh+Zirakpur",
      tagline: "Where Turkish allure meets the colors of celebration",
      image: {
        src: "/events/mehendi.webp", // from assets-source/cards-with-names/Turkish-Mehendi.png
        width: 1080,
        height: 2340,
        background: "#f1e6d4",
        alt: "Watercolour of women applying mehendi on cushions and rugs, under a Turkish tiled arch hung with mosaic lanterns and bougainvillea.",
        // inside the arch: the date and month between the lanterns, the title's short first line
        // between the lowest ones and its long second line just under them (they end about 32%
        // down), and the buttons ending above the drummers' fezzes (about 60% down)
        copy: {
          box: [21.5, 59, 20, 80],
          tone: "dark",
          accent: "#1f5466",
          scale: 0.77,
          title: "Turkish Tales and\u00a0Henna Trails", // (kept together: "and Henna Trails" below)
        },
        // the seven lanterns swing a little on their chains (a longer chain, slower and less far),
        // and two drummers play in the arch behind the women
        life: {
          video: {
            src: "/events/life/mehendi-musicians.mp4", poster: "/events/life/mehendi-musicians.webp",
            mask: "/events/life/mehendi-musicians-mask.png", area: [17.5, 59.1, 65, 22.05],
          },
          wall: { src: "/events/life/mehendi-wall.webp", area: [12.87, 3.85, 64.07, 29.06] },
          swing: [
            { src: "/events/life/mehendi-lantern-1.webp", area: [13.15, 4.27, 8.61, 11.03], pivot: [52.15, 1.55], deg: 3, dur: 3.7 },
            { src: "/events/life/mehendi-lantern-2.webp", area: [23.15, 10.09, 9.54, 22.44], pivot: [49.03, 0.76], deg: 1.2, dur: 5.3 },
            { src: "/events/life/mehendi-lantern-3.webp", area: [31.02, 17.05, 8.43, 9.74], pivot: [51.1, 1.75], deg: 3.4, dur: 3.5 },
            { src: "/events/life/mehendi-lantern-4.webp", area: [67.59, 4.02, 9.07, 14.02], pivot: [49.49, 1.22], deg: 2.1, dur: 4.1 },
            { src: "/events/life/mehendi-lantern-5.webp", area: [58.7, 18.12, 6.67, 6.84], pivot: [50.69, 2.5], deg: 5.4, dur: 3.2 },
            { src: "/events/life/mehendi-lantern-6.webp", area: [63.8, 20.26, 8.43, 8.25], pivot: [51.1, 2.07], deg: 5.5, dur: 3.3 },
            { src: "/events/life/mehendi-lantern-7.webp", area: [70.46, 23.85, 6.2, 8.93], pivot: [50, 1.91], deg: 5, dur: 3.4 },
          ],
        },
      },
    },
    {
      name: "Cocktail",
      theme: "sangeet",
      date: "2027-02-19",
      start: "20:00",
      end: "00:30",
      venue: "Soho Gardens",
      address: "Panchkula",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=SOHO+Gardens%2C+Sector+32%2C+Panchkula",
      tagline: "Where every clink creates a memory and every moment bubbles with laughter",
      image: {
        src: "/events/cocktail.webp", // assets-source/cards-with-names/Cocktail-Night.webp
        width: 1080,
        height: 2340,
        background: "#0c111d",
        alt: "Watercolour of four couples dancing on a night-time party stage: crystal chandeliers under ivory arches, a black and gold DJ booth framed by white roses, and towers of champagne glasses.",
        // the starry night, from just below the middle chandelier, above the stage
        copy: {
          box: [16, 52, 12, 88],
          tone: "light",
          accent: "#e8c779",
          scale: 1.05,
          title: "A Toast to Forever",
        },
        // the stars twinkle, and smoke rolls in from the sides round the dancers' feet
        life: {
          stars: [[38.24, 16.45, 2.6], [70.09, 16.75, 2.2], [49.44, 17.09, 2.2], [63.8, 18.68, 2.2], [30.37, 19.19, 2.2], [52.69, 20.17, 2.2], [40.74, 20.47, 2.2], [56.76, 20.9, 2.2], [44.26, 21.15, 2.2], [83.06, 21.24, 1.8], [88.52, 21.97, 2.2], [57.96, 22.61, 2.2], [27.41, 22.82, 2.2], [87.04, 23.89, 2.2], [81.57, 24.02, 2.2], [46.67, 24.15, 2.2], [77.87, 24.79, 2.2], [61.94, 25.85, 2.6], [78.7, 27.65, 2.2], [84.63, 27.82, 2.2], [88.52, 31.28, 2.2], [12.5, 44.49, 2.6], [13.7, 50.09, 2.2], [15.93, 53.42, 2.2], [40.56, 55, 2.2], [36.76, 56.41, 2.6], [27.69, 62.05, 2.6], [13.7, 63.93, 2.6], [31.85, 65.81, 2.6], [62.69, 68.85, 2.6]],
          smoke: { src: "/events/life/cocktail-smoke.webp", band: [84, 100] },
        },
      },
    },
    {
      name: "Haldi",
      theme: "haldi",
      date: "2027-02-20",
      start: "11:30",
      end: "14:30",
      venue: "Poolside, Holiday Inn",
      address: "Zirakpur",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Holiday+Inn+by+IHG%2C+Chandigarh+Zirakpur",
      tagline: "Painting love in shades of sunshine",
      image: {
        src: "/events/haldi-couple.webp", // from assets-source/cards-with-names/Haldi-couple.png
        width: 738,
        height: 1600,
        background: "#fdf8ec",
        alt: "Watercolour of the bride and groom in yellow on a sofa beside a pool, friends in orange applying haldi to them, under marigold garlands, white arches and palms.",
        // the pale sky between the garlands and the palms: the date between the garlands' two
        // hanging strands (they end about 11% down), the buttons well above the couple's heads (56%).
        // Wide enough for the title and the line under it on one line each (to the palms' tips)
        copy: {
          box: [14, 52, 15, 85],
          tone: "dark",
          accent: "#8a4f0a",
          scale: 0.86,
          title: "The Hues of Yellow",
        },
        // the palms and banana leaves down each side sway a little in a breeze, and marigolds
        // shower down from them (from the palm tops and their garlands)
        life: {
          sway: [
            { src: "/events/life/haldi-trees-l.webp", area: [-1.9, 14.38, 27.91, 43.75], amp: 1.36, dur: 4.6 },
            { src: "/events/life/haldi-trees-r.webp", area: [73.98, 14.38, 27.91, 43.75], amp: 1.36, dur: 5.2 },
          ],
          marigolds: {
            src: "/events/life/haldi-marigolds.webp", flowers: 5, petals: 4, size: 6.5,
            from: [[1, 19, 19, 18], [80, 18, 19, 18]], fall: 48,
          },
        },
      },
    },
    {
      name: "Wedding",
      theme: "wedding",
      date: "2027-02-20",
      start: "21:00",
      end: "02:00",
      venue: "AKM Resorts",
      address: "Patiala Zirakpur Highway",
      tagline: "A night full of starlit skies and endless ties",
      // Optional timings, e.g. [["Baraat", "4:00 PM"], ["Varmala", "7:00 PM"], ["Pheras", "10:00 PM"]]
      schedule: [
        ["Sehrabandi - 5:00 PM"],
        ["Departure of Baraat - 6:30 PM\n(Holiday Inn Chandigarh Zirakpur by IHG)"],
        ["Jaimala - 9:00 PM"],
      ],
      image: {
        src: "/events/wedding.webp", // from assets-source/cards-with-names/Wedding.png
        width: 1080,
        height: 2340,
        background: "#0b0f1b",
        alt: "Watercolour of the bride and groom at a red wedding mandap hung with marigold strings under a starry night sky, family around them.",
        // the night sky above the mandap, from just below the blossom, clear of the bells at the side
        // (wide: the schedule's lines are long). Started high and set small to hold the day's four
        // timings, so the buttons still end above the mandap's dome (about 53% down)
        copy: {
          box: [8, 45.5, 13, 87],
          tone: "light",
          accent: "#f0c97a",
          scale: 0.8,
          buttonGap: 7.5,
          title: "The Eternal Knot",
        },
        // the stars twinkle, and red petals drift down from above
        life: {
          stars: [[70.09, 12.01, 2.2], [79.35, 12.05, 2.2], [59.81, 14.74, 2.2], [63.7, 15.51, 2.2], [77.04, 15.68, 2.2], [30.46, 16.41, 2.2], [56.76, 19.57, 2.2], [44.26, 19.91, 2.2], [83.06, 20.17, 2.2], [88.52, 21.32, 2.2], [77.59, 22.01, 2.2], [67.59, 22.91, 2.2], [27.31, 22.91, 2.2], [79.35, 23.72, 2.2], [86.94, 25, 2.6], [81.67, 25.13, 2.2], [46.76, 25.3, 2.2], [93.06, 25.43, 2.2], [77.96, 26.5, 2.2], [93.06, 29.02, 1.8], [84.63, 29.83, 1.8], [88.43, 33.08, 2.2], [12.59, 45.43, 2.6], [77.5, 46.11, 2.2], [42.41, 51.5, 2.2], [34.54, 51.79, 2.2], [15.93, 52.65, 2.6], [24.72, 52.82, 2.2], [40.56, 53.38, 2.6], [35.09, 53.89, 2.6]],
          petals: "#c41230",
        },
      },
    },
  ],

  // e.g. [{ src: "/gallery/1.jpg", alt: "Rashi and Arsh in Chandigarh" }]
  gallery: [],

  rsvp: {
    // WhatsApp number with country code, digits only, e.g. "919876543210"
    whatsapp: "", // RSVP section turned off; put a number back here to show it again
    // Names and numbers shown under the form for guests who prefer to call
    replyBy: "",
  },

  closing: {
    from: "Muradia Family\nPatyal Family\nRawal Family\nWadhawan Family",
    rsvp: "Palkin Muradia",
    hashtag: "#RAabta",
  },

  music: "/music/leja.mp3", // "Leja" – Lost Stories & Jai Dhir
  // the opened scroll on cream (scripts/preview-card.cjs, from assets-source/preview/scroll-screenshot.png)
  previewImage: "/preview-scroll.jpg",
};
