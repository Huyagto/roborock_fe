import fs from "node:fs/promises";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = ["/", "/products", "/introduce", "/store", "/login", "/register", "/forgot-password", "/support"];
const evidenceDir = path.resolve("../output/playwright/evidence");

test.beforeAll(async () => fs.mkdir(evidenceDir, { recursive: true }));

for (const route of routes) {
  test(`${route} renders without runtime, server, or serious accessibility errors`, async ({ page }, testInfo) => {
    const consoleIssues = [];
    const serverErrors = [];
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type())) consoleIssues.push(`${message.type()}: ${message.text()} ${message.location().url || "unknown"}`);
    });
    page.on("response", (response) => {
      if (response.status() >= 500) serverErrors.push(`${response.status()} ${response.url()}`);
    });

    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.status(), `document status for ${route}`).toBeLessThan(500);
    await expect(page.locator("body")).toBeVisible();

    const safeName = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
    await page.screenshot({ path: path.join(evidenceDir, `${testInfo.project.name}-${safeName}-initial.png`), fullPage: true });
    await page.keyboard.press("Tab");
    await page.screenshot({ path: path.join(evidenceDir, `${testInfo.project.name}-${safeName}-focus.png`), fullPage: false });

    const accessibility = await new AxeBuilder({ page }).analyze();
    const blocking = accessibility.violations.filter((item) => ["critical", "serious"].includes(item.impact));
    if (blocking.length) {
      console.log(`AXE ${route}: ${JSON.stringify(blocking.map((item) => ({ id: item.id, nodes: item.nodes.map((node) => node.target) })))}`);
    }
    expect.soft(blocking, `axe critical/serious on ${route}`).toEqual([]);
    expect.soft(serverErrors, `HTTP 5xx on ${route}`).toEqual([]);
    expect.soft(consoleIssues, `console errors/warnings on ${route}`).toEqual([]);
  });
}

test("checkout protects the customer journey and preserves redirect intent", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page).toHaveURL(/\/login\?redirect=%2Fcheckout/);
  const email = page.getByRole("textbox", { name: /email/i });
  if (await email.count()) {
    await email.fill("not-an-email");
    await page.keyboard.press("Tab");
    await expect(email).toHaveValue("not-an-email");
  }
});

test("home page stays within the pragmatic performance budget", async ({ page }) => {
  await page.addInitScript(() => {
    window.__auditVitals = { lcp: 0, cls: 0, inp: 0 };
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      window.__auditVitals.lcp = entries.at(-1)?.startTime || window.__auditVitals.lcp;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__auditVitals.cls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__auditVitals.inp = Math.max(window.__auditVitals.inp, entry.duration || 0);
    }).observe({ type: "event", buffered: true, durationThreshold: 16 });
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Card sau" }).click();
  await page.waitForTimeout(300);
  const metrics = await page.evaluate(() => {
    const navigation = performance.getEntriesByType("navigation")[0];
    const paints = performance.getEntriesByType("paint");
    return {
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: Math.round(document.body.getBoundingClientRect().width),
      widestElements: [...document.querySelectorAll("body *")]
        .map((element) => ({ selector: `${element.tagName.toLowerCase()}.${String(element.className || "").split(" ")[0]}`, right: Math.round(element.getBoundingClientRect().right), width: Math.round(element.getBoundingClientRect().width) }))
        .filter((item) => item.right > document.body.getBoundingClientRect().right + 1)
        .sort((left, right) => right.right - left.right)
        .slice(0, 5),
      domContentLoaded: Math.round(navigation?.domContentLoadedEventEnd || 0),
      loadComplete: Math.round(navigation?.loadEventEnd || 0),
      firstContentfulPaint: Math.round(paints.find((entry) => entry.name === "first-contentful-paint")?.startTime || 0),
      largestContentfulPaint: Math.round(window.__auditVitals?.lcp || 0),
      cumulativeLayoutShift: Number((window.__auditVitals?.cls || 0).toFixed(4)),
      interactionToNextPaint: Math.round(window.__auditVitals?.inp || 0),
    };
  });
  console.log(`PERFORMANCE /: ${JSON.stringify(metrics)}`);
  expect(metrics.loadComplete).toBeLessThan(5000);
  expect(metrics.firstContentfulPaint).toBeLessThan(4000);
  expect(metrics.largestContentfulPaint).toBeGreaterThan(0);
  expect(metrics.largestContentfulPaint).toBeLessThan(2500);
  expect(metrics.cumulativeLayoutShift).toBeLessThanOrEqual(0.1);
  expect(metrics.interactionToNextPaint).toBeLessThanOrEqual(200);
});
