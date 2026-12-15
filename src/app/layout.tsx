import type { Metadata, Viewport } from "next";
import {
  Inter,
  Cairo,
  Playfair_Display,
  Cormorant_Garamond,
  Poppins,
  Montserrat,
  Space_Grotesk,
  Lora,
  Cinzel,
  Raleway,
  Plus_Jakarta_Sans,
  Outfit,
  DM_Serif_Display,
  Amiri,
  Tajawal,
  Almarai,
  Noto_Naskh_Arabic,
  Readex_Pro,
  Changa,
  El_Messiri,
  IBM_Plex_Sans_Arabic,
  Reem_Kufi,
} from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Toaster } from "sonner";
import { siteConfig } from "@/config/site";
import { getDirection, type Locale } from "@/i18n/config";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const raleway = Raleway({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-raleway",
  display: "swap",
});

const dmSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const bodoniModa = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-bodoni-moda",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-amiri",
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-tajawal",
  display: "swap",
});

const almarai = Almarai({
  subsets: ["arabic"],
  weight: ["400", "700", "800"],
  variable: "--font-almarai",
  display: "swap",
});

const notoNaskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  variable: "--font-noto-naskh",
  display: "swap",
});

const readexPro = Readex_Pro({
  subsets: ["arabic", "latin"],
  variable: "--font-readex-pro",
  display: "swap",
});

const changa = Changa({
  subsets: ["arabic", "latin"],
  variable: "--font-changa",
  display: "swap",
});

const elMessiri = El_Messiri({
  subsets: ["arabic", "latin"],
  variable: "--font-el-messiri",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-arabic",
  display: "swap",
});

const reemKufi = Reem_Kufi({
  subsets: ["arabic", "latin"],
  variable: "--font-reem-kufi",
  display: "swap",
});

const fontVariables = [
  inter.variable,
  playfair.variable,
  cormorant.variable,
  poppins.variable,
  montserrat.variable,
  spaceGrotesk.variable,
  lora.variable,
  cinzel.variable,
  raleway.variable,
  dmSans.variable,
  outfit.variable,
  bodoniModa.variable,
  cairo.variable,
  amiri.variable,
  tajawal.variable,
  almarai.variable,
  notoNaskh.variable,
  readexPro.variable,
  changa.variable,
  elMessiri.variable,
  ibmPlexArabic.variable,
  reemKufi.variable,
].join(" ");

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — Créez votre boutique en ligne en 5 minutes`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.descriptionFr,
  metadataBase: new URL(siteConfig.url),
  openGraph: {
    title: `${siteConfig.name} — La solution e-commerce des vendeurs tunisiens`,
    description: siteConfig.descriptionFr,
    type: "website",
    locale: "fr_TN",
    siteName: siteConfig.name,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#5B3CF5",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = (await getLocale()) as Locale;
  const messages = await getMessages();
  const dir = getDirection(locale);

  return (
    <html
      lang={locale}
      dir={dir}
      className={fontVariables}
      suppressHydrationWarning
    >
      <body className="min-h-screen w-full max-w-[100vw] overflow-x-hidden antialiased selection:bg-[#5B3CF5]/15 selection:text-[#5B3CF5]">
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
          <Toaster
            position={dir === "rtl" ? "top-left" : "top-right"}
            richColors
            closeButton
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
