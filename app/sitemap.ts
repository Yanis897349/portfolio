import type { MetadataRoute } from "next";

import { paths, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    en: new URL(paths.en, siteUrl).toString(),
    fr: new URL(paths.fr, siteUrl).toString(),
  };

  return Object.values(languages).map((url) => ({
    url,
    changeFrequency: "monthly",
    priority: 1,
    alternates: { languages },
  }));
}
