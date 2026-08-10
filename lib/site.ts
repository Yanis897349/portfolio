const productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
const resolvedUrl = configuredUrl ??
  (productionUrl ? `https://${productionUrl}` : "http://localhost:3000");

export const siteUrl = new URL(new URL(resolvedUrl).origin);
