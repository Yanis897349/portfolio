import { defineConfig, devices } from "@playwright/test";

const port = process.env.CONDUCTOR_PORT ?? "4173";
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    command: `mise exec -- pnpm dev --hostname localhost --port ${port}`,
    env: {
      NEXT_PUBLIC_SITE_URL: baseURL,
    },
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
