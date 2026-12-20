const productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
const defaultOrigin = process.env.NODE_ENV === "production"
  ? "https://yanis-kernoua.dev"
  : "http://localhost:3000";

export const siteUrl = new URL(
  new URL(configuredUrl ?? (productionUrl ? `https://${productionUrl}` : defaultOrigin)).origin,
);

export const paths = { en: "/", fr: "/fr" } as const;
