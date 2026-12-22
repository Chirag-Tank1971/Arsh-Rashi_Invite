/* ------------------------------------------------------------------
   WEDDING DETAILS — edit only this file.
   Everything in [square brackets] is a placeholder to replace.
   Dates:  "YYYY-MM-DD"      Times: 24-hour "HH:MM" (Indian time)
   ------------------------------------------------------------------ */

export type EventTheme = "haldi" | "mehendi" | "sangeet" | "wedding" | "reception";

/**
 * A cut-out painting (transparent WebP in /public/seams) that hangs across the join
 * between two sections, so one scene flows into the next.
 * motion: "sway" for hanging things, "drift" for clouds and smoke, or leave it out.
 */
export interface Seam {
  src: string;
  width: number;
  height: number;
  motion?: "sway" | "drift";
  /**
   * A scroll story for this painting:
   * "lift"  – rises and fades away like a veil being raised as you scroll past
   * "meet"  – two separate hands slide in from either side and clasp (needs `parts`)
   * "light" – starts dark, then each lamp in `lights` lights up in turn
   */
  fx?: "lift" | "meet" | "light";
  /** For fx "meet": the two hands as separate cut-outs, same size as the painting:
   *  [left hand (drawn on top), right hand]. Laid together they make the full picture. */
  parts?: [string, string];
  /** For fx "light": flame positions in % of the painting, left to right [x, y] */
  lights?: [number, number][];
}

export interface WeddingEvent {
  name: string;
  theme: EventTheme;
  date: string;
  start: string;
  end?: string;
  venue: string;
  address: string;
  /** Paste a Google Maps link, or leave empty to search the address */
  mapsUrl?: string;
  /** Script headline under "Join us for a", e.g. "Turkish Themed Mehendi" */
  title?: string;
  /** Italic line under the function name */
  tagline?: string;
  /** Who signs this card: "With love, …" */
  hosts?: string;
  /** Short closing line, e.g. "Let's paint the night in joy!" */
  closingLine?: string;
  dressCode?: string;
  /** Timings within the day, e.g. ["Pheras", "4:30 PM"] */
  schedule?: [string, string][];
  /**
   * A finished card picture (in /public) to show instead of the drawn page.
   * `alt` should repeat the card's wording for screen readers.
   */
  image?: {
    src: string; width: number; height: number; alt: string; background?: string;
    /** A silent looping video of the picture (made from the card's GIF); `src` is its still */
    video?: string;
    /** Soft glows laid over lights in the picture, in % of the picture: [x, y, size] */
    glows?: [number, number, number][];
    /** Height (in % of the picture) of the blank band between the details and the painting,
     *  where the Directions / Calendar buttons sit. Default 61. */
    actionsAt?: number;
    /** The picture's lines of text, in % of the picture: [top, bottom, left, right]. They are
     *  written in one after another when the card comes into view (measured from the picture). */
    lines?: [number, number, number, number][];
    /** The picture's paper colour, which covers the lines until they are written in */
    paper?: string;
    /** The painting at the foot of the card, brought to life on scroll (components/CardScene.tsx) */
    scene?: CardScene;
    /** Small movements on the picture: lanterns, trees, stars, smoke, petals (components/CardLife.tsx) */
    life?: CardLife;
    /** For a picture without words: the card's wording, written over its blank space as text */
    copy?: CardCopy;
  };
  /** Art across the join below this event's page */
  seamAfter?: Seam;
}

/** The wording laid over a card picture's blank space (components/EventCard.tsx). */
export interface CardCopy {
  /** The clear space to write in, in % of the picture: [top, bottom, left, right] edges. The
   *  wording starts at its top edge and runs down (keep it above the buttons, actionsAt). */
  box: [number, number, number, number];
  /** "dark" ink on a pale picture (a paper-coloured halo), or "light" ink on a dark one */
  tone: "dark" | "light";
  /** The colour all the wording is written in */
  accent: string;
  /** Text size, 1 = normal; smaller for a tight space */
  scale?: number;
  /** The function's name, in script. The line under it, the day, month, time (or the schedule)
   *  and the venue are written from the event's own tagline, date, start, schedule, venue and
   *  address. */
  title: string;
}

/**
 * The painting at the foot of a card picture. It bleeds in like watercolour when it scrolls
 * into view and drifts a little as you scroll; the details below are laid over it.
 * Every position is in % of the picture: x across, y down; size in % of its width.
 */
export interface CardScene {
  /** Where the painting begins (its top edge fades over the paper) */
  top: number;
  /** Colour of the petals drifting down over the painting; leave out for none */
  petals?: string;
  /** Lights in the painting: [x, y, size, kind] — fairy bulbs blink, lamps breathe, fire flickers */
  lights?: [number, number, number, "light" | "lamp" | "fire"][];
  /** Areas where something rises: [x, y, width, height, kind] */
  rise?: [number, number, number, number, "bubbles" | "embers" | "steam"][];
  /** Water that shimmers: [x, y, width, height] */
  water?: [number, number, number, number][];
  /**
   * Water that flows: that part of the painting, rippled by a moving distortion. `clip` keeps
   * the ripple to the water (a CSS polygon in % of the area); `src` is a picture of the area to
   * ripple instead of the card itself (e.g. the water with the boats lifted out of it).
   */
  flow?: { area: [number, number, number, number]; clip?: string; src?: string }[];
  /** Parts of the painting that sway as if in a breeze (flowers, leaves): [x, y, width, height] */
  sway?: [number, number, number, number][];
  /** Boats lifted out of the painting that float along: drift in % of the picture's width */
  boats?: { src: string; area: [number, number, number, number]; drift: number; dur: number }[];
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
  bride: string;
  /** under the bride's name: her grandparents */
  elders: string[];
  joiner: string;
  groom: string;
  groomParents: string;
  date: string;
  time: string;
  venueLabel: string;
  venue: string;
  address: string;
  hashtag: string;
}

export interface WeddingConfig {
  /** Names as they appear on the invite (bride's side usually first) */
  first: string;
  second: string;
  joiner: string;
  monogram: string;
  /** Monogram logo in /public, shown on the door seal and at the end */
  logo: string;
  /** The logo again, small (about 400 px), so the door seal appears at once; falls back to logo */
  sealLogo?: string;
  /**
   * The invitation, written on the painted scroll in the hero (public/scroll/hib-*.webp),
   * which unrolls when the doors open; then the lines appear one by one. Leave it out to
   * show the plain hero instead.
   */
  heroCard?: { text: ScrollText };
  /** The oval #RAabta emblem (transparent, in /public), hung as a small charm from the scroll */
  emblem?: { src: string; width: number; height: number };
  invocation: string;
  /** Ganesh mantra shown at the start, one entry per line. Empty list hides it. */
  mantra: string[];
  hosts: string;
  secondParents: string;
  blessing: { sanskrit: string[]; english: string };
  /** Shown under the moon once it is scratched; \n makes a line break */
  dateText: string;
  /** Painted on the path of the #Raabta scene, under the hashtag */
  storyLine: string;
  /** The save-the-date section: its days are circled on the month's calendar */
  saveTheDate: { title: string; days: string[]; place: string };
  /** Countdown target; keep the +05:30 for Indian time */
  countdownTo: string;
  /** Heading and line under the countdown */
  countdownTitle: string;
  countdownNote: string;
  events: WeddingEvent[];
  gallery: { src: string; alt: string }[];
  rsvp: {
    /** WhatsApp number with country code, digits only, e.g. "919876543210". Empty hides RSVP. */
    whatsapp: string;
    replyBy: string;
  };
  closing: { from: string; hashtag: string };
  /** Art across the joins below the fixed sections (events carry their own seamAfter) */
  seams: Partial<Record<"hero" | "invitation" | "blessing" | "moon" | "rsvp", Seam>>;
  /** File in /public, e.g. "/music.mp3". Empty hides the music button. */
  music: string;
  /** Link-preview image in /public, 1200×630 */
  previewImage: string;
}

export const wedding: WeddingConfig = {
  first: "Rashi",
  second: "Arsh",
  joiner: "with",
  monogram: "RA",
  logo: "/raabta-watercolour.webp", // from assets-source/raabta-logo.png
  sealLogo: "/art/seal.webp", // the same logo at 400 px, for the door seal
  // cut out from assets-source/raabta-emblem.jpg; the same emblem is on the link preview (public/preview.jpg)
  emblem: { src: "/emblem.webp", width: 300, height: 464 },
  // written on the hibiscus scroll (assets-source/scroll-hibiscus.jpg)
  heroCard: {
    text: {
      invocation: ["।। श्री गणेशाय नमः ।।"],
      hosts: "BHAVNA & ATUL SEHGAL",
      request: ["warmly invite you to grace", "the auspicious occasion of the"],
      occasion: "WEDDING CEREMONY",
      relation: "of their beloved daughter",
      bride: "Rashi",
      elders: ["G/Do SMT. VEENA SEHGAL &", "LATE SH. RAMESH SEHGAL"],
      joiner: "with",
      groom: "Arsh",
      groomParents: "(S/O MEGHNA & SANJAY MURADIA)",
      date: "Saturday, 20th February 2027",
      time: "8:30 pm onwards",
      venueLabel: "Venue:",
      venue: "AKM Resorts",
      address: "Patiala Road, Zirakpur",
      hashtag: "#RAabta",
    },
  },

  invocation: "॥ श्री गणेशाय नमः ॥",
  mantra: [
    "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।",
    "निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
  ],

  hosts:
    "With the heavenly blessings of Lt. Sh. Ramesh Sehgal and the loving blessings of Veena Sehgal, Bhavna & Atul Sehgal request your graceful presence at the wedding of their daughter",
  // \n makes a new line
  secondParents:
    "Son of Meghna & Sanjay Muradia\nGrandson of Lt. Sh. Sudershan Kumar Muradia & Lt. Kamlesh Muradia",

  blessing: {
    sanskrit: [
      "स्वस्ति न इन्द्रो वृद्धश्रवाः ।",
      "स्वस्ति नः पूषा विश्ववेदाः ।",
      "स्वस्ति नस्तार्क्ष्यो अरिष्टनेमिः ।",
      "स्वस्ति नो बृहस्पतिर्दधातु ॥",
    ],
    english:
      "May auspiciousness, protection, wisdom and well-being accompany you on your journey through life.",
  },

  dateText: "19th & 20th\nFebruary 2027",
  storyLine: "From \u201CHi\u201D to \u201CI Do\u201D",
  saveTheDate: { title: "Save the Date", days: ["2027-02-19", "2027-02-20"], place: "Zirakpur \u00B7 Chandigarh" },
  countdownTo: "2027-02-20T20:00:00+05:30", // the wedding: reception of the baraat, 8 pm
  countdownTitle: "Countdown to 20 February 2027",
  countdownNote:
    "Mark your calendars — the celebrations begin on 19 February 2027 and culminate with the wedding on 20 February 2027.",

  // Start times as given by the family; end times are estimates (used only for 'Add to calendar').
  events: [
    {
      name: "Mehendi",
      theme: "mehendi",
      date: "2027-02-19",
      start: "11:30",
      end: "15:30",
      venue: "Backlawn, Park Plaza",
      address: "Zirakpur",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Park+Plaza%2C+Chandigarh+Zirakpur",
      title: "Turkish Tales and Henna Trails",
      tagline: "Where Turkish allure meets the colors of celebration",
      closingLine: "Let's paint the day in joy!",
      dressCode: "Turkish Chic",
      image: {
        src: "/events/mehendi.webp", // from assets-source/cards-with-names/Turkish-Mehendi.png
        width: 1080,
        height: 2340,
        background: "#f1e6d4",
        alt: "Watercolour of women applying mehendi on cushions and rugs, under a Turkish tiled arch hung with mosaic lanterns and bougainvillea.",
        // inside the arch: the date between the lowest lanterns (they end about 32% down), the
        // title below them, and the buttons ending well above the women's heads (about 71% down)
        copy: {
          box: [27, 66, 20, 80],
          tone: "dark",
          accent: "#1f5466",
          scale: 0.86,
          title: "Turkish Tales and Henna Trails",
        },
        // the seven lanterns swing a little on their chains (a longer chain, slower and less far)
        life: {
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
      start: "19:00",
      end: "23:30",
      venue: "Soho Gardens",
      address: "Panchkula",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=SOHO+Gardens%2C+Sector+32%2C+Panchkula",
      title: "The Golden Hour",
      tagline: "An evening of golden glamour and sparkling spirits.",
      closingLine: "Bring your best moves!",
      dressCode: "Cocktail glam",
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
          title: "The Golden Hour",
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
      start: "10:30",
      end: "13:30",
      venue: "Poolside, Holiday Inn",
      address: "Zirakpur",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Holiday+Inn+by+IHG%2C+Chandigarh+Zirakpur",
      title: "Turmeric Tales",
      tagline: "Celebrating the glow of togetherness",
      closingLine: "Come ready to turn a little golden!",
      dressCode: "Shades of yellow",
      image: {
        src: "/events/haldi-couple.webp", // from assets-source/cards-with-names/Haldi-couple.png
        width: 738,
        height: 1600,
        background: "#fdf8ec",
        alt: "Watercolour of the bride and groom in yellow on a sofa beside a pool, friends in orange applying haldi to them, under marigold garlands, white arches and palms.",
        // the pale sky between the garlands and the palms: the date between the garlands' two
        // hanging strands (they end about 11% down), the buttons well above the couple's heads (56%)
        copy: {
          box: [14, 52, 23, 77],
          tone: "dark",
          accent: "#8a4f0a",
          scale: 0.86,
          title: "Turmeric Tales",
        },
        // the palms and banana leaves down each side sway a little in a breeze
        life: {
          sway: [
            { src: "/events/life/haldi-trees-l.webp", area: [-1.9, 14.38, 27.91, 43.75], amp: 1.36, dur: 4.6 },
            { src: "/events/life/haldi-trees-r.webp", area: [73.98, 14.38, 27.91, 43.75], amp: 1.36, dur: 5.2 },
          ],
        },
      },
    },
    {
      name: "Wedding",
      theme: "wedding",
      date: "2027-02-20",
      start: "20:00",
      end: "02:00",
      venue: "AKM Resorts",
      address: "Patiala Zirakpur Highway",
      title: "The Wedding Chapter",
      tagline: "Two hearts, one story and a forever waiting to unfold.",
      closingLine: "Your blessings are our greatest gift",
      dressCode: "Indian traditional",
      // Optional timings, e.g. [["Baraat", "4:00 PM"], ["Varmala", "7:00 PM"], ["Pheras", "10:00 PM"]]
      schedule: [["Reception of Baraat", "8:00 PM"], ["Pheras", "12:00 Midnight"]],
      image: {
        src: "/events/wedding.webp", // from assets-source/cards-with-names/Wedding.png
        width: 1080,
        height: 2340,
        background: "#0b0f1b",
        alt: "Watercolour of the bride and groom at a red wedding mandap hung with marigold strings under a starry night sky, family around them.",
        // the night sky above the mandap, from just below the blossom, clear of the bells at the side
        // (wide: the schedule's lines are long). A touch smaller since the line under the title and
        // the town were added, so the buttons still end above the mandap's dome (about 53% down)
        copy: {
          box: [10, 45.5, 13, 87],
          tone: "light",
          accent: "#f0c97a",
          scale: 0.92,
          title: "The Wedding Chapter",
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
    from: "SEHGAL’S\nKAPUR’S",
    hashtag: "#RAabta",
  },

  // Paintings that hang across the joins between sections (see public/seams)
  // art hung across the joins between sections (none at present)
  seams: {},

  music: "/music/leja.mp3", // "Leja" – Lost Stories & Jai Dhir
  // the opened scroll on cream (scripts/preview-card.cjs, from assets-source/preview/scroll-screenshot.png)
  previewImage: "/preview-scroll.jpg",
};
