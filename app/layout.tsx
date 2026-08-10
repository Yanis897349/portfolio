import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  axes: ["opsz"],
});

const productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ??
  (productionUrl ? `https://${productionUrl}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Yanis Kernoua, Software Engineer",
  description:
    "Portfolio of Yanis Kernoua, a Paris-based software engineer working across full-stack products, systems, and AI.",
  applicationName: "Yanis Kernoua",
  authors: [{ name: "Yanis Kernoua" }],
  creator: "Yanis Kernoua",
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
      <body className={inter.variable}>{children}</body>
    </html>
  );
}
