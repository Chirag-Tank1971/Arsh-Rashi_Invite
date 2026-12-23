import type { Metadata, Viewport } from "next";
import { Abhaya_Libre, Alex_Brush, Great_Vibes, Lora, Tinos, Tiro_Devanagari_Hindi } from "next/font/google";
import { wedding } from "@/config/wedding";
import "./globals.css";
import "./event-cards.css";

// Two typefaces for the whole invitation: headings and names in a formal calligraphy script
// (Great Vibes) and every other word in Lora. Tiro only for the Sanskrit, and Abhaya Libre only
// for the writing on the hero scroll.
const heading = Great_Vibes({ variable: "--font-heading", weight: "400", subsets: ["latin"] });
// the groom's name on the scroll: a script of the same kind whose capital A reads as an A
// (Great Vibes' looks like "Cl")
const groom = Alex_Brush({ variable: "--font-groom", weight: "400", subsets: ["latin"] });
const abhaya = Abhaya_Libre({ variable: "--font-abhaya", weight: "500", subsets: ["latin"] });
const lora = Lora({
  variable: "--font-lora",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});
const deva =Tiro_Devanagari_Hindi({ variable: "--font-deva", weight: "400", subsets: ["devanagari", "latin"] });
// The family names at the end are set in Times New Roman, which Android phones do not have;
// there Tinos, drawn to Times New Roman's measurements, stands in for it.
const times = Tinos({ variable: "--font-times", weight: "400", subsets: ["latin"] });

const couple = `${wedding.first} & ${wedding.second}`;

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL to your live address so link previews find the image
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: `${couple} · Wedding`,
  description: `You are invited to the wedding of ${wedding.first} and ${wedding.second}.`,
  openGraph: {
    type: "website",
    title: `${couple} — Wedding Invitation`,
    description: "Tap to open your invitation",
    images: [{ url: wedding.previewImage, width: 1200, height: 630 }],
  },
};

export const viewport: Viewport = {
  themeColor: "#fdfaf5",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-opened: the invitation is open from the start (no gate to tap through first), so the
    // page scrolls and the pieces waiting for it (smooth scrolling) are on
    <html lang="en" data-opened="" className={`${deva.variable} ${heading.variable} ${groom.variable} ${lora.variable} ${times.variable} ${abhaya.variable}`}>
      <body>{children}</body>
    </html>
  );
}
