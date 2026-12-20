import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function openPortfolio(page: Page, path = "/") {
  await page.goto(path);
  // The clock renders a time once the interactive controls have hydrated.
  await expect(page.locator(".city-clock time")).toBeAttached();
}

test("publishes both languages, a social image and the document headers", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBe(true);
  const headers = response!.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toBe(
    "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  );
  expect(headers["x-powered-by"]).toBeUndefined();

  const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? page.url()).origin;
  const robotsResponse = await page.request.get("/robots.txt");
  expect(robotsResponse.ok()).toBeTruthy();
  expect(await robotsResponse.text()).toContain(`Sitemap: ${origin}/sitemap.xml`);

  const sitemapResponse = await page.request.get("/sitemap.xml");
  expect(sitemapResponse.ok()).toBeTruthy();
  const sitemap = await sitemapResponse.text();
  for (const [lang, path] of [["en", "/"], ["fr", "/fr"]]) {
    if (lang === "fr") await page.goto(path);
    const url = path === "/" ? origin : origin + path;
    expect(sitemap).toContain(`<loc>${origin}${path}</loc>`);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
    await expect(page.locator('link[rel="alternate"]')).toHaveCount(2);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", url);

    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(image).toContain(`${origin}/`);
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", image!);
    const result = await page.request.get(new URL(image!).pathname);
    expect(result.ok()).toBeTruthy();
    expect(result.headers()["content-type"]).toContain("image/png");

    await expect(page.locator("header img")).toHaveCount(0);
    const person = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
    expect(person.worksFor.name).toBe("Dexera");
    expect(person).not.toHaveProperty("image");
  }
});

test("updates the profile, projects, schools and résumé download", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && /hydrat|server rendered/i.test(message.text())) {
      errors.push(message.text());
    }
  });
  await openPortfolio(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Yanis Kernoua");
  await expect(page.locator(".identity")).toContainText("Co-founder of Dexera");
  await expect(page.locator("#about")).toContainText("$50K in six months");
  await expect(page.locator("#projects li")).toHaveCount(6);
  await expect(page.getByText("Vueling Hackathon")).toBeVisible();
  await expect(page.locator("a[data-project]")).toHaveCount(5);
  await expect(page.locator('a[data-project="Atlas"]')).toHaveAttribute("data-active", "false");
  await expect(page.getByText("Software Engineering Exchange")).toBeVisible();
  await expect(page.getByText("Lycée Louis-le-Grand")).toBeVisible();
  await expect(page.getByText("AWS Certified Solutions Architect", { exact: false })).toBeVisible();
  const header = page.locator("#about");
  for (const [name, href] of [
    ["GitHub", "https://github.com/Yanis897349/"],
    ["LinkedIn", "https://www.linkedin.com/in/yanis-k-b78121362"],
    ["Email", "mailto:yanis.kernoua@epitech.eu"],
    ["Dexera", "https://usedexera.com/"],
    ["Zenask", "https://www.linkedin.com/company/zenask/"],
    ["Epitech", "https://www.epitech.eu/"],
  ]) {
    await expect(header.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }

  const resume = page.getByRole("link", { name: "Résumé" });
  await expect(resume).toHaveAttribute("href", "/yanis-kernoua-resume.pdf");
  const download = page.waitForEvent("download");
  await resume.click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("yanis-kernoua-resume.pdf");
  const bytes = await readFile(await file.path());
  expect(bytes.toString("ascii", 0, 5)).toBe("%PDF-");
  expect(bytes.equals(await readFile("public/yanis-kernoua-resume.pdf"))).toBeTruthy();
  expect(errors).toEqual([]);
});

test("supports keyboard disclosure, individual roles and expanding the entire history", async ({ page }) => {
  await openPortfolio(page);
  const dexera = page.locator("#roles summary").filter({ hasText: "Dexera" });
  const opened = page.locator("#roles details[open]");
  await expect(opened).toHaveCount(0);
  await dexera.press("Enter");
  await expect(opened).toHaveCount(1);
  await expect(opened).toContainText("195 markets");
  await expect(opened.getByRole("link")).toHaveAttribute("href", "https://usedexera.com/");
  await page.getByRole("button", { name: "Expand all" }).click();
  await expect(opened).toHaveCount(5);
  await expect(page.getByRole("link", { name: "CreaBoost on LinkedIn" })).toHaveAttribute(
    "href", "https://www.linkedin.com/company/creaboost/",
  );
  await expect(page.getByText(/scheduling errors by 80%/)).toBeVisible();
  await page.getByRole("button", { name: "Collapse all" }).click();
  await expect(opened).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Expand all" })).toBeVisible();
});

test("navigates the index, including adjacent sections near the bottom", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPortfolio(page);
  const index = page.getByRole("navigation", { name: "On this page" });
  const toggle = index.locator("summary");
  if (isMobile) {
    await toggle.click();
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await expect(index.locator("details").getByText("Projects")).toBeHidden();
    await toggle.click();
  }
  await index.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.getByRole("heading", { name: "Selected projects" })).toBeInViewport();
  if (isMobile) {
    await expect(index.locator("details")).not.toHaveAttribute("open");
  } else {
    for (const name of ["Education", "Stack", "Contact"]) {
      const link = index.getByRole("link", { name, exact: true });
      await link.click();
      await expect(link).toHaveAttribute("aria-current", "location");
      await expect(page.locator(`#${name.toLowerCase()}`)).toBeInViewport();
    }
  }
  await page.getByRole("link", { name: "Back to top" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});

test("keeps the chosen theme across language changes and switches city time", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await openPortfolio(page);
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await page.getByRole("link", { name: "FR", exact: true }).click();
  await expect(page).toHaveURL(/\/fr$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await expect(page.getByRole("heading", { name: "Expérience" })).toBeVisible();
  await expect(page.getByRole("link", { name: "CV", exact: true })).toHaveAttribute(
    "href", "/yanis-kernoua-resume.pdf",
  );
  const clock = page.locator(".city-clock");
  await expect(clock.locator("time")).toHaveText(/^\d{2}:\d{2}$/);
  await expect(clock.locator('img[data-active="true"]')).toHaveAttribute("src", "/images/paris.png");
  await clock.click();
  await expect(clock).toContainText("Pékin");
  await expect(clock.locator('img[data-active="true"]')).toHaveAttribute("src", "/images/beijing.png");
  await page.getByRole("button", { name: "Mode clair" }).click();
  await page.getByRole("link", { name: "EN", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
});

test("copies the address and selects it when clipboard access is denied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openPortfolio(page);
  const copy = page.getByRole("button", { name: "Copy email address" });
  const feedback = page.locator(".contact-email").getByRole("status");
  await copy.click();
  await expect(feedback).toHaveText("Email copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("yanis.kernoua@epitech.eu");

  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException("Not allowed"));
  });
  await copy.click();
  await expect(feedback).toContainText("Address selected");
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("yanis.kernoua@epitech.eu");
});

test("keeps one unclipped project preview and dismisses it on blur or Escape", async ({ page, isMobile }) => {
  test.skip(isMobile, "Hover preview is desktop-only.");
  await openPortfolio(page);
  await page.getByRole("link", { name: "Yanis Kernoua" }).hover();
  await expect(page.locator(".name-sparkles")).toBeVisible();
  await expect(page.locator(".name-sparkles path")).toHaveCount(3);

  const preview = page.getByTestId("project-preview");
  for (const name of ["Trace", "Atlas", "Culprit", "Raytracer", "Boundary"]) {
    await page.locator(`a[data-project="${name}"]`).hover();
    await expect(preview).toBeVisible();
    await expect(preview).toContainText(name);
    await expect(preview).toBeInViewport({ ratio: 1 });
    expect(await preview.evaluate((card) => card.scrollHeight <= card.clientHeight)).toBe(true);
    const box = await preview.boundingBox();
    const link = await page.locator(`a[data-project="${name}"]`).boundingBox();
    expect(box!.x + box!.width).toBeLessThan(link!.x);
  }
  await expect(preview).toContainText("Live policy audit");
  const trace = page.locator('a[data-project="Trace"]');
  await trace.focus();
  await expect(preview).toHaveCount(1);
  await expect(preview).toContainText("Trace");
  await page.keyboard.press("Escape");
  await expect(preview).toBeHidden();
  await page.keyboard.press("Tab");
  await expect(preview).toContainText("Atlas");
  await page.locator('a[data-project="Atlas"]').blur();
  await expect(preview).toBeHidden();
});

test("touch layouts show project details and fit the narrowest phones", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Touch fallback is mobile-only.");
  await page.setViewportSize({ width: 320, height: 660 });
  for (const path of ["/", "/fr"]) {
    await openPortfolio(page, path);
    await page.locator(".expand-roles").click();
    await expect(page.locator("#roles details[open]")).toHaveCount(5);
    await page.locator('a[data-project="Atlas"]').focus();
    await expect(page.getByTestId("project-preview")).toBeHidden();
    await expect(page.locator('a[data-project="Trace"] .row-description')).toBeVisible();
    await expect(page.locator('a[data-project="Boundary"] .row-description')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});

test("reduced motion leaves the introduction readable and the preview stationary", async ({ page, isMobile }) => {
  test.skip(isMobile, "Desktop preview assertion.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPortfolio(page);
  await page.getByRole("link", { name: "Yanis Kernoua" }).hover();
  await expect(page.locator(".name-sparkles")).toBeHidden();
  await expect(page.locator(".intro")).toContainText("I study software engineering at Epitech");
  await expect(page.locator(".dexera path")).toHaveCSS("animation-name", "none");
  await page.locator('a[data-project="Culprit"]').focus();
  const preview = page.getByTestId("project-preview");
  await expect(preview).toBeVisible();
  await expect(preview).toHaveCSS("transform", "none");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(preview).toBeHidden();
});

test.describe("with JavaScript disabled", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps the profile, native disclosures and essential links usable", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".intro")).toContainText("I study software engineering");
    await expect(page.getByRole("link", { name: "Résumé" })).toBeVisible();
    await page.locator("#roles summary").first().click();
    await expect(page.getByText(/195 markets/)).toBeVisible();
    await expect(page.locator(".theme-toggle")).toBeHidden();
    await expect(page.locator(".expand-roles")).toBeHidden();
    await page.getByRole("link", { name: "FR", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    await expect(page.getByRole("heading", { name: "Projets choisis" })).toBeVisible();
  });
});

test("has no automatic accessibility violations in light or expanded dark layouts", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await openPortfolio(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.emulateMedia({ colorScheme: "dark" });
  await openPortfolio(page, "/fr");
  await page.getByRole("button", { name: "Tout déplier" }).click();
  await expect(page.locator("#roles details[open]")).toHaveCount(5);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
