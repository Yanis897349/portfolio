import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";

import { siteUrl } from "@/lib/site";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  axes: ["opsz"],
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "Yanis Kernoua, Software Engineer",
  description:
    "Portfolio of Yanis Kernoua, a Paris-based software engineer working across full-stack products, systems, and AI.",
  applicationName: "Yanis Kernoua",
  authors: [{ name: "Yanis Kernoua" }],
  creator: "Yanis Kernoua",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Yanis Kernoua",
    "software engineer",
    "Next.js",
    "Go",
    "Rust",
    "C++",
    "Paris",
  ],
  openGraph: {
    type: "website",
    url: "/",
    locale: "en_US",
    title: "Yanis Kernoua, Software Engineer",
    description: "Full-stack products, systems, and AI.",
    siteName: "Yanis Kernoua",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yanis Kernoua, Software Engineer",
    description: "Full-stack products, systems, and AI.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
