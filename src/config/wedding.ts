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
  logo: "/raabta-logo.webp",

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
      seamAfter: { src: "/seams/lanterns.webp", width: 1080, height: 484, motion: "sway" },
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
      // The card picture has its own date and venue printed on it (8 Nov 2027, Amritsar),
      // which differ from the details above. Replace it with a corrected card before sharing.
      image: {
        src: "/mehendi-card-tall.webp",
        width: 852,
        height: 1846,
        // the hanging and floor lanterns in the picture
        glows: [[10, 26.5, 24], [25.2, 21.7, 18], [22.3, 70.7, 14], [17.4, 73.6, 10], [29.6, 74.3, 11]],
        background: "#f4dfc0",
        alt: "Mehendi invitation card. You are cordially invited to celebrate Rashi & Arsh's Mehendi. A night of colours, culture and celebration as we adorn our hands with love and joy! Join us for a Turkish Themed Mehendi. Saturday, 8th November 2027, 7:00 PM onwards, The Grand Ballroom, The Luxury Hotel, Amritsar. With love, Khushi & Aadit. Let's paint the night in joy! Dress code: Turkish Chic.",
      },
    },
    {
      name: "Cocktail",
      seamAfter: { src: "/seams/marigold.webp", width: 1400, height: 491, motion: "sway" },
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
    },
    {
      name: "Haldi",
      seamAfter: { src: "/seams/jasmine.webp", width: 1400, height: 586, motion: "sway" },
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
    },
    {
      name: "Wedding",
      seamAfter: { src: "/seams/smoke.webp", width: 1400, height: 700, motion: "drift" },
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
    },
  ],

  // e.g. [{ src: "/gallery/1.jpg", alt: "Rashi and Arsh in Chandigarh" }]
  gallery: [],

  rsvp: {
    // WhatsApp number with country code, digits only, e.g. "919876543210"
    whatsapp: "[RSVP WhatsApp number]",
    // Names and numbers shown under the form for guests who prefer to call
    replyBy: "",
  },

  closing: {
    from: "The Sehgal & Muradia Families",
    hashtag: "#RAabta",
  },

  // Paintings that hang across the joins between sections (see public/seams)
  seams: {
    hero: { src: "/seams/dupatta.webp", width: 1400, height: 713, fx: "lift" },
    invitation: {
      src: "/seams/lamps.webp", width: 1400, height: 784, motion: "sway", fx: "light",
      lights: [[8.3, 40], [20.7, 43], [34, 55], [50, 64], [65.6, 55], [79.2, 43], [91.7, 40]],
    },
    blessing: { src: "/seams/clouds.webp", width: 1400, height: 345, motion: "drift" },
    moon: {
      src: "/seams/hands-his.webp", width: 1400, height: 672, fx: "meet",
      parts: ["/seams/hands-her.webp", "/seams/hands-his.webp"],
    },
    rsvp: { src: "/seams/tassel.webp", width: 1400, height: 550, motion: "sway" },
  },

  music: "",
  previewImage: "/preview.jpg",
};
