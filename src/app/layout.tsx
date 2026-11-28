import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { siteUrl } from "@/data/romaData";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const title = "Roma Sandwich | Sandwichería y fábrica de sándwiches en Córdoba";
const description =
  "Sandwichería y fábrica de sándwiches de miga en Córdoba. Sánguches artesanales, tradicionales, gourmet, picadas, tortas saladas y catering en Montevideo 712.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  keywords: [
    "sandwichería Córdoba",
    "sanguchería Córdoba",
    "fábrica de sándwiches Córdoba",
    "fábrica de sándwiches de miga",
    "sándwiches de miga Córdoba",
    "sánguches de miga Córdoba",
    "sánguches Córdoba",
    "sánguches artesanales",
    "sándwiches tradicionales Córdoba",
    "sándwiches tortuguita",
    "pan ciabatta",
    "pan focaccia",
    "picadas Córdoba",
    "tortas saladas Córdoba",
    "catering Córdoba",
    "Roma Sandwich",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: "/img/logo.jpg",
    apple: "/img/logo.jpg",
  },
  openGraph: {
    url: siteUrl,
    title,
    description,
    type: "website",
    locale: "es_AR",
    siteName: "Roma Sandwich",
    images: [
      {
        url: "/img/triples.jpg",
        width: 1200,
        height: 896,
        alt: "Sándwiches de miga artesanales Roma Sandwich en Córdoba",
      },
      {
        url: "/img/logo.jpg",
        width: 150,
        height: 150,
        alt: "Logo Roma Sandwich",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/img/triples.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
