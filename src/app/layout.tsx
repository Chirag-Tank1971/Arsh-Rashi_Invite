import type { Metadata, Viewport } from "next";
import { Abhaya_Libre, Gelasio, Lora, Pinyon_Script, Tiro_Devanagari_Hindi } from "next/font/google";
import { wedding } from "@/config/wedding";
import "./globals.css";
import "./event-cards.css";

// Two typefaces for the whole invitation: headings and names in a calligraphy script (Pinyon
// Script, the stand-in for Candlescript, a paid font not on Google Fonts; Candlescript is used
// first if installed) and every other word in Lora. Tiro only for the Sanskrit, and Abhaya Libre
// only for the writing on the hero scroll.
const heading = Pinyon_Script({ variable: "--font-heading", weight: "400", subsets: ["latin"] });
const abhaya = Abhaya_Libre({ variable: "--font-abhaya", weight: "500", subsets: ["latin"] });
const lora = Lora({
  variable: "--font-lora",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});
const deva =Tiro_Devanagari_Hindi({ variable: "--font-deva", weight: "400", subsets: ["devanagari", "latin"] });
// The family names at the end are set in Georgia Pro, a paid font used where installed; Gelasio,
// drawn to Georgia's measurements, stands in for it on phones that have neither (Android).
const georgia = Gelasio({ variable: "--font-georgia", weight: "400", subsets: ["latin"] });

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
    // page scrolls and the pieces waiting for it (the thread, the arch, smooth scrolling) are on
    <html lang="en" data-opened="" className={`${deva.variable} ${heading.variable} ${lora.variable} ${georgia.variable} ${abhaya.variable}`}>
      <body>{children}</body>
    </html>
  );
}
