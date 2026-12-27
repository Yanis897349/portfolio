import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function openPortfolio(page: Page, path = "/") {
  await page.goto(path);
  // Both the animated and immediate-reading paths mark the intro on hydration.
  await expect(page.locator(".intro")).toHaveAttribute("data-state", /typing|complete/);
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

    const avatar = page.locator("header .avatar");
    await expect(avatar).toHaveCSS("border-radius", "50%");
    await expect(avatar).toHaveJSProperty("complete", true);
    expect(await avatar.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    const icon = await page.locator('link[rel="icon"]').getAttribute("href");
    const tabIcon = await page.request.get(icon!);
    expect(tabIcon.ok()).toBe(true);
    expect(tabIcon.headers()["content-type"]).toContain("image/png");
    const person = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
    expect(person.worksFor.name).toBe("Dexera");
    expect(person).not.toHaveProperty("image");
    const bjtu = "https://bjtu.edu.cn/";
    for (const section of ["#about", "#education"]) {
      await expect(page.locator(section).getByRole("link", { name: /Beijing Jiaotong University/ }))
        .toHaveAttribute("href", bjtu);
    }
    expect(person.affiliation).toContainEqual(expect.objectContaining({ name: "Beijing Jiaotong University", url: bjtu }));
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
  await expect(page.locator(".identity")).toContainText("Software engineer and co-founder of Dexera");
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
  await dexera.press("Space");
  await page.keyboard.press("Tab");
  await expect(page.locator("#roles summary").nth(1)).toBeFocused();
  await expect(opened).toHaveCount(0);
  await dexera.press("Enter");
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
  await openPortfolio(page);
  const index = page.getByRole("navigation", { name: "On this page" });
  const toggle = index.locator("summary");
  if (isMobile) {
    await toggle.press("Enter");
    await page.keyboard.press("Tab");
    await expect(index.getByRole("link", { name: "About" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "EN", exact: true })).toBeFocused();
    await expect(index.locator("details").getByText("Projects")).toBeHidden();
    await toggle.click();
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await index.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.getByRole("heading", { name: "Selected projects" })).toBeInViewport();
  if (isMobile) {
    await expect(index.locator("details")).not.toHaveAttribute("open");
    await expect(toggle).toHaveText("Projects");
    await expect(toggle).toBeInViewport();
    await toggle.click();
    await expect(index.locator(".mobile-index .reading-rail")).toBeVisible();
    await expect(index.locator(".mobile-index .rail-stop[data-reached]")).toHaveCount(3);
    await index.getByRole("link", { name: "Contact" }).click();
    await expect(toggle).toHaveText("Contact");
    await expect(page.locator("#contact")).toBeInViewport();
  } else {
    await expect(page.locator(".desktop-index .rail-stop[data-reached]")).toHaveCount(3);
    // Tall viewports leave only a few pixels of scrolling after Education.
    await page.setViewportSize({ width: 1280, height: 1080 });
    for (const name of ["Education", "FAQ", "Contact"]) {
      const link = index.getByRole("link", { name, exact: true });
      await link.click();
      await expect(link).toHaveAttribute("aria-current", "location");
      await expect(page.locator(`#${name.toLowerCase()}`)).toBeInViewport();
      const offset = await link.evaluate(el => {
        const y = el.closest(".index-route")!.querySelector<SVGGElement>(".route-marker")!.getScreenCTM()!.f;
        const box = el.getBoundingClientRect();
        return Math.abs(y - (box.top + box.height / 2));
      });
      expect(offset).toBeLessThan(1);
      if (name === "FAQ") {
        // A reply creates room to continue scrolling past a previously clamped link.
        await page.locator(".questions summary").first().click();
        await expect(link).toHaveAttribute("aria-current", "location");
        await page.mouse.wheel(0, 500);
        await expect(index.getByRole("link", { name: "Contact" })).toHaveAttribute("aria-current", "location");
      }
    }
    await expect(page.locator(".desktop-index .rail-stop[data-reached]")).toHaveCount(6);
  }
  await page.getByRole("link", { name: "Back to top" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await expect(page.locator(".page-controls")).toHaveAttribute("data-direction", "up");
});

test("starts white even on a dark OS and remembers a theme choice across languages", async ({ page, isMobile }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await openPortfolio(page);
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  const toggle = page.getByRole("button", { name: "Dark mode" });
  if (isMobile) await toggle.tap();
  else await toggle.click();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  // A page-wide transition used to intercept the second click.
  if (!isMobile) {
    await page.locator(".theme-toggle").dblclick();
    await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  }
  await page.emulateMedia({ colorScheme: "light" });
  await page.getByRole("link", { name: "FR", exact: true }).click();
  await expect(page).toHaveURL(/\/fr$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await expect(page.getByRole("heading", { name: "Expérience" })).toBeVisible();
  await expect(page.getByRole("link", { name: "CV", exact: true })).toHaveAttribute(
    "href", "/yanis-kernoua-resume.pdf",
  );
  await expect(page.locator("html")).toHaveAttribute("data-scroll-behavior", "smooth");
  await page.getByRole("button", { name: "Mode clair" }).press("Space");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.getByRole("link", { name: "EN", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
});

test("language and theme controls stay aligned and follow the visible tab order", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 680 });
  await openPortfolio(page);
  const controls = page.locator(".languages a, .theme-toggle");
  const alignment = await page.evaluate(mobile => {
    const bounds = (el: Element) => el.getBoundingClientRect();
    const row = bounds(document.querySelector(mobile ? ".mobile-index summary" : ".resume-link")!);
    return Array.from(document.querySelectorAll(".languages a, .theme-toggle"), (el) => {
      const { top, height, width } = bounds(el);
      return Math.abs(top + height / 2 - row.top - row.height / 2) < 1 && width >= 44 && height >= 44;
    });
  }, isMobile);
  expect(alignment).toEqual([true, true, true]);

  await controls.first().focus();
  await page.keyboard.press("Tab");
  await expect(controls.nth(1)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Dark mode" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: isMobile ? "Yanis Kernoua" : "About", exact: true })).toBeFocused();
});

test("questions open one reply at a time with keyboard navigation and a working project link", async ({ page, isMobile }) => {
  await openPortfolio(page, isMobile ? "/fr#faq" : "/#faq");
  const questions = page.locator(".questions summary");
  const open = page.locator(".questions details[open]");
  await expect(questions).toHaveCount(3);
  await expect(open).toHaveCount(0);
  await questions.first().press("Enter");
  await expect(open).toContainText("PostgreSQL");
  await questions.first().press("ArrowDown");
  await expect(questions.nth(1)).toBeFocused();
  await page.keyboard.press("Space");
  await expect(open).toHaveCount(1);
  const trace = open.getByRole("link", { name: "Trace" });
  await expect(trace).toHaveAttribute("href", "https://github.com/Yanis897349/trace");
  await page.keyboard.press("Tab");
  await expect(trace).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(questions.nth(1)).toBeFocused();
  await expect(open).toHaveCount(0);
  await page.keyboard.press("End");
  await expect(questions.last()).toBeFocused();
  await expect(page.locator(".desktop-index a[aria-current]")).toHaveAttribute("href", "#faq");
  if (isMobile) await questions.last().tap();
  else await questions.last().click();
  await expect(open.getByRole("link", { name: "Culprit" })).toBeVisible();
  await questions.last().press("Enter");
  await expect(open).toHaveCount(0);
});

test("keeps the reading position when changing language", async ({ page }) => {
  await openPortfolio(page);
  const selected = page.locator('.languages [aria-current="page"]');
  await expect(selected).toHaveText("EN");
  await expect(page.getByRole("navigation", { name: "Language" }).getByRole("link")).toHaveCount(2);
  await page.locator("#projects").evaluate(element => element.scrollIntoView({ behavior: "instant" }));
  const french = page.getByRole("link", { name: "FR", exact: true });
  await expect(french).toHaveAttribute("href", "/fr#projects");
  await french.click();
  await expect(page).toHaveURL(/\/fr#projects$/);
  await expect(selected).toHaveText("FR");
  await expect(page.getByRole("heading", { name: "Projets choisis" })).toBeInViewport();
  await expect(page.getByRole("link", { name: "EN", exact: true })).toHaveAttribute("href", "/#projects");
  await expect(page.locator(".intro [data-typed]")).toHaveCount(0);
});

test("types all three paragraphs in order, correcting a slip without shifting the page", async ({ page, isMobile }) => {
  const [path, typo, word] = isMobile ? ["/fr", "l’informatiuqe", "l’informatique"] : ["/", "softwrae", "software"];
  const start = new Date("2026-01-01T12:00:00Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(+start + 1000));
  await openPortfolio(page, path);

  const intro = page.locator(".intro");
  await expect(intro.locator("[data-typed]")).toHaveAttribute("aria-hidden", "true");
  await expect(intro.locator(".brand img").last()).toHaveCSS("opacity", "0");
  await expect(intro.locator("p").last()).toHaveCSS("background-image", "none", { pseudo: "before" });
  await expect(intro.locator(".dexera svg")).toHaveCSS("opacity", "0");
  for (const link of await intro.getByRole("link").all()) {
    await expect(link).toHaveCSS("text-decoration-line", "none");
  }
  const before = await intro.boundingBox();
  const content = await intro.locator("p").allTextContents();
  const samples = await intro.evaluateHandle(element => {
    const paragraphs = Array.from(element.querySelectorAll("p"));
    const result = { frames: [] as string[], order: [] as number[] };
    const observer = new MutationObserver(() => {
      const caret = element.querySelector<HTMLElement>("[data-typed]");
      if (!caret) return observer.disconnect();
      const index = paragraphs.findIndex(p => p.contains(caret));
      if (result.order.at(-1) !== index) result.order.push(index);
      if (index === 0) result.frames.push(caret.dataset.typed!);
    });
    observer.observe(element, { subtree: true, attributeFilter: ["data-typed"] });
    return result;
  });

  await page.clock.runFor(680);
  await expect(intro).toHaveAttribute("data-phase", "correcting");
  await page.clock.runFor(1400);
  await expect(intro).toHaveAttribute("data-phase", "writing");
  await expect(intro.locator('[data-done="stream"] [data-typed]')).toHaveCount(1);
  await page.clock.runFor(5920);
  const { frames, order } = await samples.jsonValue();
  expect(order).toEqual([0, 1, 2]);
  const error = frames.indexOf(typo);
  expect(error).toBeGreaterThan(0);
  expect(frames.slice(error + 1, error + 4)).toEqual([typo.slice(0, -1), typo.slice(0, -2), typo.slice(0, -3)]);
  expect(frames.indexOf(word)).toBeGreaterThan(error);
  await expect(intro.locator("[data-typed]")).toHaveCount(0);
  await expect(intro.locator(".brand img").last()).toHaveCSS("opacity", "1");
  await expect(intro.getByRole("link", { name: "Epitech" })).toHaveCSS("text-decoration-line", "underline");
  await expect(intro.locator(".dexera svg")).toHaveCSS("opacity", "1");
  expect(await intro.locator("p").allTextContents()).toEqual(content);
  expect(await intro.boundingBox()).toEqual(before);
  await expect(page.locator(".writing-status")).toBeHidden();
});

test("the writing indicator lets the reader skip the animation", async ({ page, isMobile }) => {
  await openPortfolio(page, isMobile ? "/fr" : "/");
  const showAll = page.getByRole("button", { name: isMobile ? "Afficher toute la présentation" : "Show full introduction" });
  if (isMobile) await showAll.tap();
  else await showAll.press("Enter");
  await expect(page.locator(".intro")).toHaveAttribute("data-state", "complete");
  await expect(page.locator(".intro [data-typed]")).toHaveCount(0);
  await expect(showAll).toBeHidden();
});

test("a tap or keyboard focus reveals the entire introduction immediately", async ({ page, isMobile }) => {
  await openPortfolio(page);
  const intro = page.locator(".intro");
  const lastLink = intro.getByRole("link", { name: "Zenask" });
  await expect(intro.locator("[data-typed]")).toHaveCount(1);
  if (isMobile) await intro.tap({ position: { x: 5, y: 10 } });
  else await lastLink.focus();
  await expect(intro.locator("[data-typed]")).toHaveCount(0);
  await expect(lastLink).toHaveCSS("pointer-events", "auto");
  await expect(lastLink.locator("img")).toHaveCSS("opacity", "1");
});

test("selecting the introduction only copies completed words while typing continues", async ({ page, context, isMobile }) => {
  test.skip(isMobile, "Mouse drag and double-click selection.");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const start = new Date("2026-01-01T12:00:00Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(+start + 1000));
  await openPortfolio(page);
  await page.clock.runFor(1600);

  const intro = page.locator(".intro");
  const typed = intro.locator(".word[data-done]");
  const selected = () => page.evaluate(() => window.getSelection()?.toString().trim());
  await typed.nth(1).dblclick();
  expect(await selected()).toBe("study");
  await page.evaluate(() => window.getSelection()?.removeAllRanges());

  const box = (await intro.boundingBox())!;
  await page.mouse.move(box.x + 1, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 1, box.y + box.height - 12, { steps: 8 });
  await page.mouse.up();
  await expect(intro).toHaveAttribute("data-state", "typing");
  const visible = (await typed.allTextContents()).join("").trim();
  expect(visible).toContain("software");
  expect(await selected()).toBe(visible);
  await page.keyboard.press("ControlOrMeta+c");
  expect(await page.evaluate(async () => (await navigator.clipboard.readText()).trim())).toBe(visible);
  const before = await typed.count();
  await page.clock.runFor(500);
  expect(await typed.count()).toBeGreaterThan(before);
  await expect(intro).toHaveAttribute("data-state", "typing");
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
  for (const name of ["Vueling Hackathon", "Trace", "Atlas", "Culprit", "Raytracer", "Boundary"]) {
    const row = page.locator(`[data-project="${name}"]`);
    await row.hover();
    await expect(preview).toBeVisible();
    await expect(preview).toContainText(name);
    await expect(preview).toBeInViewport({ ratio: 1 });
    expect(await preview.evaluate((card) => card.scrollHeight <= card.clientHeight)).toBe(true);
    const box = await preview.boundingBox();
    const bounds = await row.boundingBox();
    expect(box!.x + box!.width).toBeLessThan(bounds!.x);
  }
  await expect(preview).toContainText("Live policy audit");
  await preview.hover();
  await expect(preview).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(preview).toBeHidden();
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

test("can browse all six illustrations and return to the same project links", async ({ page, isMobile }) => {
  await openPortfolio(page);
  const links = page.locator("#projects a[data-project]");
  const hrefs = () => links.evaluateAll(items => items.map(link => link.getAttribute("href")));
  const repositories = await hrefs();
  const gallery = page.getByRole("button", { name: "Gallery view" });
  const list = page.getByRole("button", { name: "List view" });
  const illustrations = page.locator("#project-list .scene");
  await expect(list).toHaveAttribute("aria-pressed", "true");
  const vueling = page.getByRole("button", { name: "View Vueling Hackathon in gallery" });
  const technology = page.locator('[data-project="Vueling Hackathon"] .project-technology');
  await expect(technology).toContainText("Whisper + ML Kit");
  if (isMobile) {
    await vueling.tap();
  } else {
    await vueling.focus();
    await expect(page.getByTestId("project-preview")).toContainText("In-flight translation");
    await vueling.press("Enter");
  }
  await expect(gallery).toBeFocused();
  await expect(gallery).toHaveAttribute("aria-pressed", "true");
  await expect(illustrations).toHaveCount(6);
  await expect(technology).toContainText("Whisper + ML Kit");
  await expect(illustrations.first()).toContainText("Example stack");
  await expect(page.getByText("In-flight translation")).toBeVisible();
  await expect(page.locator(".document-shell")).not.toContainText("\u00b7");
  await links.first().focus();
  await expect(page.getByTestId("project-preview")).toBeHidden();
  expect(await hrefs()).toEqual(repositories);
  await list.press("Enter");
  await expect(list).toHaveAttribute("aria-pressed", "true");
  await expect(illustrations).toHaveCount(0);
  expect(await hrefs()).toEqual(repositories);
});

test("keeps heading gaps and columns aligned as the content changes", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPortfolio(page, isMobile ? "/fr" : "/");
  await page.evaluate(() => document.fonts.ready);

  // Compare the first visible line or image, including any padding inside the row.
  const gaps = () => page.locator(".section-heading").evaluateAll(headings => headings.map(heading => {
    const first = heading.parentElement!.querySelector(".scene-frame, .row-title, .questions summary, :scope > p")!;
    return first.getBoundingClientRect().top - heading.querySelector("h2")!.getBoundingClientRect().bottom;
  }));
  const list = await gaps();
  expect(Math.min(...list)).toBeGreaterThan(0);
  expect(Math.max(...list) - Math.min(...list)).toBeLessThan(1);

  await page.locator(".expand-roles").click();
  const indents = await page.locator("#roles details").evaluateAll(roles => roles.map(role => {
    const left = (selector: string) => role.querySelector(selector)!.getBoundingClientRect().left;
    return Math.abs(left(".row-title") - left(".role-meta"));
  }));
  expect(Math.max(...indents)).toBeLessThan(1);

  await page.locator(".project-views button").last().click();
  expect(await gaps()).toEqual(list);
  if (!isMobile) {
    const tops = await page.locator("#project-list .row-title").evaluateAll(titles =>
      titles.map(title => title.getBoundingClientRect().top),
    );
    expect(tops[0]).toEqual(tops[1]);
    // WebKit used to retain the two-column image height after a resize.
    await page.setViewportSize({ width: 390, height: 844 });
    const offsets = await page.locator("#project-list .scene-frame").evaluateAll(frames => frames.map(frame => {
      const title = frame.parentElement!.querySelector(".row-title")!;
      const gap = title.getBoundingClientRect().top - frame.getBoundingClientRect().bottom;
      return Math.abs(gap - parseFloat(getComputedStyle(frame).marginBottom));
    }));
    expect(Math.max(...offsets)).toBeLessThan(1);
  }
});

test("touch layouts show project details and fit the narrowest phones", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Touch fallback is mobile-only.");
  await page.setViewportSize({ width: 320, height: 660 });
  for (const path of ["/", "/fr"]) {
    await openPortfolio(page, path);
    const links = await page.locator(".masthead nav a").evaluateAll(items =>
      items.map(item => item.getBoundingClientRect().toJSON()),
    );
    expect(links.every(link => link.top === links[0].top && link.width >= 44 && link.height >= 44)).toBe(true);
    await page.locator(".expand-roles").click();
    await expect(page.locator("#roles details[open]")).toHaveCount(5);
    await page.locator('a[data-project="Atlas"]').focus();
    await expect(page.getByTestId("project-preview")).toBeHidden();
    await expect(page.locator('a[data-project="Trace"] .row-description')).toBeVisible();
    await expect(page.locator('a[data-project="Boundary"] .row-description')).toBeVisible();
    await page.locator(".project-views button").last().click();
    await expect(page.locator("#project-list .scene-frame")).toHaveCount(6);
    expect(await page.locator("#project-list .scene").evaluateAll(scenes =>
      scenes.every(scene => scene.scrollWidth <= scene.clientWidth && scene.scrollHeight <= scene.clientHeight),
    )).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

    // The contact row should clear the role even when the text wraps at high zoom.
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    const gap = await page.locator(".masthead").evaluate(header =>
      header.querySelector("nav")!.getBoundingClientRect().top -
      header.querySelector(".identity")!.getBoundingClientRect().bottom,
    );
    expect(gap).toBeGreaterThanOrEqual(0);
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
  await expect(page.locator(".intro [data-typed]")).toHaveCount(0);
  expect(await page.locator(".intro").evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  await expect(page.locator(".languages [aria-current]")).toHaveCSS("transition-duration", "0s");
  await expect(page.locator(".writing-status")).toBeHidden();
  await expect(page.locator(".theme-toggle svg")).toHaveCSS("transition-duration", "0s");
  await expect(page.locator(".desktop-index .route-marker")).toHaveCSS("transition-duration", "0s");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  await page.locator('a[data-project="Culprit"]').focus();
  const preview = page.getByTestId("project-preview");
  await expect(preview).toBeVisible();
  await expect(preview).toHaveCSS("transform", "none");
  await expect(preview.locator(".terminal-result")).toHaveCSS("animation-name", "none");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(preview).toBeHidden();
});

test.describe("with JavaScript disabled", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps the profile, native disclosures and essential links usable", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".intro")).toContainText("I study software engineering");
    await expect(page.locator(".intro")).toHaveCSS("opacity", "1");
    await expect(page.getByRole("link", { name: "Résumé" })).toBeVisible();
    await page.locator("#roles summary").first().click();
    await expect(page.getByText(/195 markets/)).toBeVisible();
    await expect(page.locator(".writing-status")).toBeHidden();
    await expect(page.locator(".theme-toggle")).toBeHidden();
    await expect(page.locator(".expand-roles")).toBeHidden();
    await expect(page.locator(".project-views")).toBeHidden();
    await page.getByRole("link", { name: "FR", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    await expect(page.getByRole("heading", { name: "Projets choisis" })).toBeVisible();
    await page.locator(".questions summary").last().press("Enter");
    await expect(page.locator(".reply a").last()).toBeVisible();
  });
});

test("has no automatic accessibility violations in light or expanded dark layouts", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await openPortfolio(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.emulateMedia({ colorScheme: "dark" });
  await openPortfolio(page, "/fr");
  await page.getByRole("button", { name: "Mode sombre" }).click();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await page.getByRole("button", { name: "Tout déplier" }).click();
  await expect(page.locator("#roles details[open]")).toHaveCount(5);
  await page.getByRole("button", { name: "Vue en galerie" }).click();
  await page.locator(".questions summary").nth(1).click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
