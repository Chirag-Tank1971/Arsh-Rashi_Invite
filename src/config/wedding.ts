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
  };
  /** Art across the join below this event's page */
  seamAfter?: Seam;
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

/** The wording on the hero scroll, top to bottom */
export interface ScrollText {
  /** Devanagari lines under the monogram */
  invocation: string[];
  blessingsOf: string;
  elders: string;
  hosts: string;
  request: string;
  occasion: string;
  relation: string;
  bride: string;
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
  /** Countdown target; keep the +05:30 for Indian time */
  countdownTo: string;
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
      invocation: [
        "।। श्री गणेशाय नमः ।।",
        "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभः।",
        "निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा।।",
      ],
      blessingsOf: "With the Blessings of",
      elders: "Smt. Veena Sehpal & Late Sh. Ramesh Sehpal",
      hosts: "Bhavna & Atul Sehpal",
      request: "solicit your gracious presence & blessings at the",
      occasion: "Wedding Ceremony",
      relation: "of their daughter",
      bride: "Rashi",
      joiner: "with",
      groom: "Arsh",
      groomParents: "(S/o Meghna & Sanjay Muradia)",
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
  countdownTo: "2027-02-20T16:00:00+05:30", // TIME TO CONFIRM: start of the wedding

  // TIMES TO CONFIRM: only dates and venues were given, so every start/end time below is a guess.
  events: [
    {
      name: "Mehendi",
      theme: "mehendi",
      date: "2027-02-19",
      start: "12:00",
      end: "16:00",
      venue: "Plaza Lawn",
      address: "Park Plaza, Zirakpur",
      title: "Turkish Themed Mehendi",
      tagline: "A day of colours, culture and celebration as we adorn our hands with love and joy!",
      hosts: "Khushi & Aadit",
      closingLine: "Let's paint the day in joy!",
      dressCode: "Turkish Chic",
      image: {
        src: "/events/mehendi-watercolour.webp",
        width: 1080,
        height: 2340,
        background: "#fbf4e9",
        alt: "You are invited to celebrate Rashi & Arsh's Turkish Mehendi. A night of colours, culture and celebration as we adorn our hands with love and joy! Friday, 19 February 2027, 7 PM onwards. Plaza Lawn at Park Plaza, Zirakpur. Dress code: Turkish Chic. Watercolour flowers and a glowing Turkish lantern beside the waterfront.",
        paper: "#fbf1e9",
        lines: [
          [16.3, 17.3, 18.4, 81.5], [20.5, 26.5, 7, 91.6], [29.6, 31.9, 9.9, 90], [35, 36.9, 19.8, 80.2],
          [37.6, 39.4, 20.6, 79.4], [42.6, 44.7, 24.6, 75.3], [45.9, 46.9, 36.3, 63.6], [49.3, 51, 24.9, 75],
          [52.3, 53.3, 40.4, 59.6], [55.3, 56.6, 32.9, 67],
        ],
        scene: {
          top: 61,
          petals: "#d63c8a", // bougainvillea
          lights: [[88, 78.2, 30, "lamp"], [42.6, 70.1, 9, "lamp"]], // the mosaic lantern, the setting sun
          rise: [[60.5, 70.5, 9, 6.6, "steam"]], // over the tea glass
          // the Bosphorus, with the two ferries lifted out (public/events/mehendi-water.webp)
          flow: [{
            area: [25, 72.82, 49.07, 4.19],
            src: "/events/mehendi-water.webp",
            clip: "polygon(2% 0, 94% 0, 94% 88%, 68% 92%, 68% 100%, 19% 100%, 19% 59%, 2% 59%)",
          }],
          boats: [
            { src: "/events/mehendi-boat-1.webp", area: [26.02, 73.25, 10.65, 2.05], drift: 6, dur: 28 },
            { src: "/events/mehendi-boat-2.webp", area: [48.43, 73.85, 10.56, 2.05], drift: -7, dur: 34 },
          ],
        },
      },
    },
    {
      name: "Cocktail",
      theme: "sangeet",
      date: "2027-02-19",
      start: "19:30",
      end: "23:30",
      venue: "SOHO Gardens",
      address: "Panchkula",
      title: "Cocktail Night",
      tagline: "An evening of music, dance and a little filmi drama",
      closingLine: "Bring your best moves!",
      dressCode: "Cocktail glam",
      image: {
        src: "/events/cocktail-watercolour.webp",
        width: 1080,
        height: 2340,
        background: "#fbf4e9",
        alt: "You are invited to celebrate Rashi & Arsh's Cocktail Night. Raise a glass to love, laughter and a night of dancing! Friday, 19 February 2027. SOHO Gardens, Panchkula. With love, Khushi & Aadit. Watercolour blue and pink flowers, fairy lights and cocktail glasses.",
        paper: "#fbf3ec",
        lines: [
          [16.3, 17.3, 18.4, 81.5], [20.5, 26.5, 7, 91.6], [29.6, 31.9, 13.1, 86.9], [35, 36.9, 28.7, 71.2],
          [37.6, 39.4, 33.3, 66.6], [42.6, 44.7, 24.6, 75.3], [47.2, 48.9, 33.1, 66.9], [50.5, 51.6, 37.6, 62.3],
          [55.5, 57.3, 27.5, 72.4],
        ],
        scene: {
          top: 60,
          // the string of fairy lights over the garden
          lights: [[64.4, 72.6, 4, "light"], [72.2, 73.2, 4, "light"], [78.5, 71.8, 4, "light"], [85.6, 71.3, 4, "light"], [92.2, 70, 4, "light"]],
          // the two coupes
          rise: [[52, 80.8, 18, 3.8, "bubbles"], [75, 78.3, 15, 3.7, "bubbles"]],
          // the roses and leaves in the vase
          sway: [[0, 62, 41, 16.5]],
        },
      },
    },
    {
      name: "Haldi",
      theme: "haldi",
      date: "2027-02-20",
      start: "10:00",
      end: "13:00",
      venue: "Poolside",
      address: "Holiday Inn, Zirakpur",
      title: "Haldi by the Pool",
      tagline: "A sunny morning of turmeric, laughter and blessings for the couple",
      closingLine: "Come ready to turn a little golden!",
      dressCode: "Shades of yellow",
      image: {
        src: "/events/haldi-watercolour.webp",
        width: 1080,
        height: 2340,
        background: "#fbf4e9",
        alt: "You are invited to celebrate Rashi & Arsh's Haldi. A little sunshine, a splash of yellow and a whole lot of love! Saturday, 20 February 2027. Poolside, Holiday Inn, Zirakpur. With love, Khushi & Aadit. Watercolour yellow marigold flowers and a swing draped in yellow fabric beside a pool.",
        paper: "#fbf2eb",
        lines: [
          [16.3, 17.3, 18.4, 81.5], [20.5, 26.5, 7, 91.6], [29.7, 31.9, 36.9, 63.1], [35, 36.9, 24.3, 75.6],
          [37.6, 39.4, 33.4, 66.5], [42.6, 44.7, 22.3, 77.6], [46.9, 49.2, 27.3, 72.7], [50.5, 51.6, 39.8, 60.2],
          [55.5, 57.3, 27.5, 72.4],
        ],
        scene: {
          top: 58.5,
          petals: "#f39a1c", // marigold
          // the pool, kept off its stone edge and the swing
          flow: [{ area: [0, 80.6, 47.5, 12.2], clip: "polygon(0 0, 95% 0, 88% 35%, 72% 65%, 48% 79%, 0 100%)" }],
        },
      },
    },
    {
      name: "Wedding",
      theme: "wedding",
      date: "2027-02-20",
      start: "16:00",
      end: "23:30",
      venue: "AKM",
      address: "[Address, City]",
      title: "Varmala & Phere",
      tagline: "Two families, one sacred fire and seven vows",
      closingLine: "Your blessings are our greatest gift",
      dressCode: "Indian traditional",
      // Optional timings, e.g. [["Baraat", "4:00 PM"], ["Varmala", "7:00 PM"], ["Pheras", "10:00 PM"]]
      schedule: [],
      image: {
        src: "/events/wedding-watercolour.webp",
        width: 1080,
        height: 2340,
        background: "#fbf4e9",
        alt: "You are invited to celebrate Rashi & Arsh's Wedding. With your blessings, we begin a lifetime of love together. Saturday, 20 February 2027. AKM. With love, Khushi & Aadit. Watercolour roses frame a bride and groom sitting together under a floral mandap.",
        paper: "#fcf3ec",
        lines: [
          [16.3, 17.3, 18.4, 81.5], [20.5, 26.5, 7, 91.6], [29.6, 31.9, 29.3, 70.6], [35, 36.9, 29.1, 70.8],
          [37.6, 39.4, 32.2, 67.7], [42.6, 44.7, 22.3, 77.6], [47.2, 48.9, 43.9, 56], [55.5, 57.3, 27.5, 72.5],
        ],
        scene: {
          top: 61,
          petals: "#d9727f", // rose
          lights: [[50.4, 82.4, 18, "fire"]], // the havan
          rise: [[47, 74, 7, 8.5, "embers"]],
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
    from: "Sehgal’s\nKapur’s",
    hashtag: "#RAabta",
  },

  // Paintings that hang across the joins between sections (see public/seams)
  seams: {
    moon: {
      src: "/seams/hands-his.webp", width: 1080, height: 554, fx: "meet",
      parts: ["/seams/hands-her.webp", "/seams/hands-his.webp"],
    },
  },

  music: "/music/leja.mp3", // "Leja" – Lost Stories & Jai Dhir
  previewImage: "/preview.jpg",
};
