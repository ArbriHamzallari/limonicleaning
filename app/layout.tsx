import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/Header";
import { ListPopup } from "@/components/ListPopup";
import { Footer } from "@/components/Footer";
import { MobileStickyCta } from "@/components/MobileStickyCta";
import { Analytics } from "@/components/Analytics";
import { InstallPromptListener } from "@/components/InstallShortcut";
import { AttributionCapture } from "@/components/AttributionCapture";
import { JsonLd, siteGraphJsonLd, siteUrl } from "@/lib/seo";

// Fonts are self-hosted (app/fonts, SIL Open Font License) so the build never fetches from
// Google Fonts. The Latin files hold every Albanian letter, ë and ç included, and are the only
// ones preloaded. The Latin Extended files download only when a page uses one of their letters
// (a customer's name, for example); app/globals.css joins each pair.
const hanken = localFont({
  src: "./fonts/hanken-grotesk-latin.woff2",
  variable: "--font-hanken",
  weight: "400 800",
  display: "swap",
});

const newsreader = localFont({
  src: "./fonts/newsreader-72-latin.woff2",
  variable: "--font-newsreader",
  weight: "300 500",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const hankenExt = localFont({
  src: "./fonts/hanken-grotesk-latin-ext.woff2",
  variable: "--font-hanken-ext",
  weight: "400 800",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

const newsreaderExt = localFont({
  src: "./fonts/newsreader-72-latin-ext.woff2",
  variable: "--font-newsreader-ext",
  weight: "300 500",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kompani Pastrimi në Tiranë | Limoni Cleaning",
    template: "%s | Limoni Cleaning",
  },
  description:
    "Pastrim profesional për shtëpi, zyra, vila dhe Airbnb në Tiranë. Na lini numrin ose na shkruani në WhatsApp dhe ju japim ofertën.",
  applicationName: "Limoni Cleaning",
  appleWebApp: { capable: true, title: "Limoni", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  // Lets env(safe-area-inset-bottom) work for the mobile action bar on iPhones.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="sq"
      className={`${hanken.variable} ${hankenExt.variable} ${newsreader.variable} ${newsreaderExt.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-lemon focus:px-4 focus:py-3 focus:text-base focus:font-semibold focus:text-ink"
        >
          Kalo te përmbajtja
        </a>
        <JsonLd data={siteGraphJsonLd()} />
        <ListPopup />
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        <MobileStickyCta />
        <InstallPromptListener />
        <AttributionCapture />
        <Analytics />
      </body>
    </html>
  );
}
