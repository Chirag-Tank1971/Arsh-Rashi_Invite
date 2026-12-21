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
  };
  /** Art across the join below this event's page */
  seamAfter?: Seam;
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
   * The printed invitation card (in /public), shown in the hero as an ancient scroll
   * that unrolls when the doors open. `alt` should repeat the card's wording.
   */
  heroCard?: { src: string; width: number; height: number; alt: string };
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
  // the sheet of the painted scroll in assets-source/scroll-invite.png; its rods are public/scroll/rod-*.webp
  heroCard: {
    src: "/scroll/sheet.webp",
    width: 912,
    height: 1838,
    alt: "Shri Ganeshaya Namah. Vakratunda Mahakaya Suryakoti Samaprabha, Nirvighnam Kuru Me Deva Sarva-Karyeshu Sarvada. With the blessings of Smt. Veena Sehpal & Late Sh. Ramesh Sehpal, Bhavna & Atul Sehpal solicit your gracious presence & blessings at the Wedding Ceremony of their daughter Rashi with Arsh (son of Meghna & Sanjay Muradia). Saturday, 20th February 2027, 8:30 pm onwards. Venue: AKM Resorts, Patiala Road, Zirakpur. #RAabta. A parchment scroll with rose-painted rollers and a tasselled cord, with the RA monogram at the top.",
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
      seamAfter: { src: "/seams/lanterns.webp", width: 1080, height: 398, motion: "sway" },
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
      },
    },
    {
      name: "Cocktail",
      seamAfter: { src: "/seams/marigold.webp", width: 1080, height: 344, motion: "sway" },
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
      },
    },
    {
      name: "Haldi",
      seamAfter: { src: "/seams/jasmine.webp", width: 1080, height: 373, motion: "sway" },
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
      },
    },
    {
      name: "Wedding",
      seamAfter: { src: "/seams/smoke.webp", width: 1080, height: 355, motion: "drift" },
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
    hero: { src: "/seams/dupatta.webp", width: 1080, height: 398, fx: "lift" },
    invitation: {
      src: "/seams/lamps.webp", width: 1080, height: 453, motion: "sway", fx: "light",
      lights: [[8.8, 34.2], [28.7, 53], [50.7, 64], [72, 53], [91.7, 33.1]],
    },
    blessing: { src: "/seams/clouds.webp", width: 1080, height: 265, motion: "drift" },
    moon: {
      src: "/seams/hands-his.webp", width: 1080, height: 554, fx: "meet",
      parts: ["/seams/hands-her.webp", "/seams/hands-his.webp"],
    },
    rsvp: { src: "/seams/tassel.webp", width: 1080, height: 354, motion: "sway" },
  },

  music: "/music/leja.mp3", // "Leja" – Lost Stories & Jai Dhir
  previewImage: "/preview.jpg",
};
