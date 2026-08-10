import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("publishes crawl metadata and hardened document headers", async ({ page }) => {
  const response = await page.goto("/");
  expect(response).not.toBeNull();

  const origin = new URL(page.url()).origin;
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    origin,
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    origin,
  );

  const headers = response!.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toBe(
    "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  );
  expect(headers["x-powered-by"]).toBeUndefined();

  const robotsResponse = await page.request.get("/robots.txt");
  expect(robotsResponse.ok()).toBeTruthy();
  expect(await robotsResponse.text()).toContain(`Sitemap: ${origin}/sitemap.xml`);

  const sitemapResponse = await page.request.get("/sitemap.xml");
  expect(sitemapResponse.ok()).toBeTruthy();
  expect(await sitemapResponse.text()).toContain(`<loc>${origin}/</loc>`);
});

test("publishes the expected portfolio links and resume", async ({ page }) => {
  const hydrationErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && /hydration|server rendered/i.test(message.text())) {
      hydrationErrors.push(message.text());
    }
  });

  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "software engineer and Epitech student",
  );
  await expect(page.locator("a[data-project]")).toHaveCount(5);
  await expect(page.locator('a[data-project="Atlas"]')).toHaveAttribute(
    "data-active",
    "false",
  );
  await expect(
    page.locator('a[data-project="Atlas"] .project-arrow'),
  ).toHaveCSS("opacity", "0");
  await expect(page.getByRole("link", { name: /^github$/i }).first()).toHaveAttribute(
    "href",
    "https://github.com/Yanis897349/",
  );
  await expect(page.getByRole("link", { name: "email" })).toHaveAttribute(
    "href",
    "mailto:yanis.kernoua@epitech.eu",
  );
  await expect(page.getByRole("link", { name: /^resume$/i })).toHaveAttribute(
    "href",
    "/yanis-kernoua-resume.pdf",
  );
  await expect(page.getByRole("link", { name: "Creaboost" })).toHaveAttribute(
    "href",
    "https://www.linkedin.com/company/creaboost/",
  );
  await expect(page.getByRole("link", { name: "Zenask" })).toHaveAttribute(
    "href",
    "https://www.linkedin.com/company/zenask/",
  );
  await expect(page.getByRole("link", { name: "Epitech" })).toHaveAttribute(
    "href",
    "https://www.epitech.eu/",
  );

  await page.getByRole("link", { name: "yanis kernoua" }).hover();
  await expect(page.locator(".sparkles-text-star")).toHaveCount(3);

  const resumeResponse = await page.request.get("/yanis-kernoua-resume.pdf");
  expect(resumeResponse.ok()).toBeTruthy();
  expect(resumeResponse.headers()["content-type"]).toContain("application/pdf");
  expect(hydrationErrors).toEqual([]);
});

test("project previews follow hover and remain inside the viewport", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Hover preview is desktop-only.");
  await page.goto("/");

  const project = page.locator('a[data-project="Boundary"]');
  await project.hover();
  const preview = page.getByTestId("project-preview");
  await expect(preview).toBeVisible();
  await expect(preview).toContainText("Boundary");
  await expect(preview).toContainText("Live policy audit");

  const box = await preview.boundingBox();
  const viewport = page.viewportSize();
  expect(box).not.toBeNull();
  expect(viewport).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width);
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport!.height);

  await page.locator('a[data-project="Trace"]').focus();
  await expect(preview).toContainText("Trace");

  await page.locator('a[data-project="Trace"]').blur();
  const boundaryBox = await project.boundingBox();
  expect(boundaryBox).not.toBeNull();
  await page.mouse.move(
    boundaryBox!.x + boundaryBox!.width + 40,
    boundaryBox!.y + boundaryBox!.height / 2,
  );
  await expect(preview).toBeHidden();

  await page.getByRole("link", { name: "Creaboost" }).hover();
  const companyPreview = page.getByTestId("external-preview-creaboost");
  await expect(companyPreview).toBeVisible();
  await expect(companyPreview).toContainText("Creative performance dashboards");
});

test("touch layouts retain project details without a floating preview", async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes("mobile"), "Touch fallback is mobile-only.");
  await page.goto("/");

  await expect(page.getByText(/an open-source macro intelligence platform/)).toBeVisible();
  await expect(page.getByText(/a local MCP security firewall/)).toBeVisible();
  await expect(page.locator(".floating-preview-layer")).toBeHidden();

  const horizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(horizontalOverflow).toBeLessThanOrEqual(1);
});

test("reduced motion uses a stationary preview", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Desktop preview assertion.");
  const browserErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });
  page.on("pageerror", (error) => browserErrors.push(error.message));

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await page.locator('a[data-project="Culprit"]').focus();
  const preview = page.getByTestId("project-preview");
  await expect(preview).toBeVisible();
  await expect(preview).toHaveCSS("transform", "none");
  await expect(page.locator(".typed-intro-line-visible")).toHaveText([
    "I'm a software engineer and Epitech student in Paris.",
    "I build full-stack applications, backend services, and systems-level software with TypeScript, Go, Rust, and C++.",
    "I've shipped production systems at Creaboost and Media Service, and co-founded an AI SaaS that reached ~€1K MRR.",
  ]);
  await expect(page.locator(".typing-animation-cursor")).toHaveCount(0);
  await expect(page.locator('[data-highlighter-state="visible"]')).toHaveCount(3);
  expect(browserErrors).toEqual([]);
});

test("has no automatically detectable accessibility violations", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
