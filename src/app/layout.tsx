import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Lora, Pinyon_Script, Tiro_Devanagari_Hindi } from "next/font/google";
import { wedding } from "@/config/wedding";
import "./globals.css";
import "./event-cards.css";

// One script for the whole invitation (names, headings, the function cards' event names) and one
// serif for the words; Lora only for the cards' date, time and venue, Tiro for the Sanskrit.
const serif = Cormorant_Garamond({
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});
// Function cards: event names in a calligraphy script (stand-in for Candlescript, a paid font
// that is not on Google Fonts), date, time and venue in Lora.
const heading = Pinyon_Script({ variable: "--font-heading", weight: "400", subsets: ["latin"] });
const lora = Lora({ variable: "--font-lora", weight: ["400", "500", "600"], subsets: ["latin"] });
const deva =Tiro_Devanagari_Hindi({ variable: "--font-deva", weight: "400", subsets: ["devanagari", "latin"] });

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
    <html lang="en" className={`${serif.variable} ${deva.variable} ${heading.variable} ${lora.variable}`}>
      <body>{children}</body>
    </html>
  );
}
