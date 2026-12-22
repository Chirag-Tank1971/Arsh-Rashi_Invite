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
  /** The function's name, in script. The day, month, time (or the schedule) and the venue are
   *  written from the event's own date, start, schedule and venue. */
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
      venue: "Park Plaza",
      address: "Chandigarh Zirakpur",
      title: "Turkish Themed Mehendi",
      tagline: "A day of colours, culture and celebration as we adorn our hands with love and joy!",
      closingLine: "Let's paint the day in joy!",
      dressCode: "Turkish Chic",
      image: {
        src: "/events/mehendi.webp", // from assets-source/cards-with-names/Turkish-Mehendi.png
        width: 1080,
        height: 2340,
        background: "#f1e6d4",
        alt: "Watercolour of women applying mehendi on cushions and rugs, under a Turkish tiled arch hung with mosaic lanterns and bougainvillea.",
        // inside the arch, from just below the lanterns, above the women's heads
        copy: {
          box: [34, 59, 20, 80],
          tone: "dark",
          accent: "#1f5466",
          scale: 0.9,
          title: "Mehendi",
        },
      },
    },
    {
      name: "Cocktail",
      theme: "sangeet",
      date: "2027-02-19",
      start: "19:00",
      end: "23:30",
      venue: "SOHO Gardens",
      address: "Sector 32, Panchkula",
      title: "Cocktail",
      tagline: "An evening of music, dance and a little filmi drama",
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
          title: "Cocktail Night",
        },
      },
    },
    {
      name: "Haldi",
      theme: "haldi",
      date: "2027-02-20",
      start: "10:30",
      end: "13:30",
      venue: "Holiday Inn by IHG",
      address: "Chandigarh Zirakpur",
      title: "Haldi by the Pool",
      tagline: "A sunny morning of turmeric, laughter and blessings for the couple",
      closingLine: "Come ready to turn a little golden!",
      dressCode: "Shades of yellow",
      image: {
        src: "/events/haldi.webp", // from assets-source/cards-with-names/Haldi.png
        width: 1080,
        height: 2340,
        background: "#f6ebcf",
        alt: "Watercolour of the bride in yellow with friends applying haldi beside a pool, under marigold garlands and palms.",
        // the pale sky between the garlands and the palms, from just below the garlands, above the bride
        copy: {
          box: [17, 46, 23, 77],
          tone: "dark",
          accent: "#8a4f0a",
          scale: 0.86,
          title: "Haldi",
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
      address: "Patiala Road, Zirakpur",
      title: "Varmala & Phere",
      tagline: "Two families, one sacred fire and seven vows",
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
        // (wide: the schedule's lines are long)
        copy: {
          box: [10, 45.5, 13, 87],
          tone: "light",
          accent: "#f0c97a",
          scale: 1,
          title: "Wedding",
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
