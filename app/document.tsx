import type { Metadata } from "next";
import { Geist, Newsreader } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";

import { profile, type Locale } from "@/lib/content";
import { paths, siteUrl } from "@/lib/site";

import "./globals.css";

// A late font swap can rewrap the introduction while someone is reading it.
const geist = Geist({ subsets: ["latin"], display: "optional" });
const newsreader = Newsreader({ subsets: ["latin"], display: "swap", variable: "--font-newsreader" });

export function pageMetadata(locale: Locale): Metadata {
  const title = profile.title[locale];
  const description = profile.description[locale];
  return {
    metadataBase: siteUrl,
    title,
    description,
    applicationName: profile.name,
    authors: [{ name: profile.name }],
    creator: profile.name,
    alternates: { canonical: paths[locale], languages: paths },
    openGraph: {
      type: "website",
      url: paths[locale],
      locale: locale === "en" ? "en_US" : "fr_FR",
      title,
      description,
      siteName: profile.name,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

// Only a saved choice can override the white default before the first paint.
const themeScript = `try {
  const theme = localStorage.getItem("theme");
  if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;
} catch {}`;

export function Document({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html
      lang={locale}
      className={`${geist.className} ${newsreader.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        {process.env.VERCEL === "1" && <Analytics />}
      </body>
    </html>
  );
}
