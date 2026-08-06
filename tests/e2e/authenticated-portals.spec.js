import fs from "node:fs/promises";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const password = "123456";
const portals = [
  { slug: "customer", email: "customer1@gmail.com", route: "/profile" },
  { slug: "pos", email: "pos.q1@roborock.com", route: "/staff/pos-staff" },
  { slug: "service", email: "service@roborock.com", route: "/staff/service-staff" },
  { slug: "technical", email: "tech@roborock.com", route: "/staff/tech-staff" },
  { slug: "warehouse", email: "warehouse.q1@roborock.com", route: "/staff/warehouse-staff" },
  { slug: "supervisor", email: "supervisor.q1@roborock.com", route: "/admin/supervisor" },
  { slug: "operations", email: "ops@roborock.com", route: "/admin/operations" },
  { slug: "bod", email: "bod@roborock.com", route: "/admin/bod" },
  { slug: "product-manager", email: "pm@roborock.com", route: "/admin/product-manager" },
  { slug: "system-admin", email: "admin@roborock.com", route: "/admin/system-admin" },
];

const evidenceDir = path.resolve("../output/playwright/evidence/portals");
const sessionDir = path.resolve("test-results/.auth-sessions");
test.beforeAll(async () => fs.mkdir(evidenceDir, { recursive: true }));

async function authenticate(page, request, email) {
  await fs.mkdir(sessionDir, { recursive: true });
  const sessionPath = path.join(sessionDir, `${email.replace(/[^a-z0-9]/gi, "-")}.json`);
  let session;
  try {
    session = JSON.parse(await fs.readFile(sessionPath, "utf8"));
  } catch {
    const response = await request.post("http://localhost:5000/api/auth/login", {
      data: { email, password },
    });
    expect(response.ok(), `login ${email}`).toBeTruthy();
    const envelope = await response.json();
    session = envelope?.data;
    await fs.writeFile(sessionPath, JSON.stringify(session), "utf8");
  }
  expect(session?.accessToken).toBeTruthy();
  expect(session?.user).toBeTruthy();
  await page.addInitScript((value) => {
    localStorage.setItem("auth_access_token", value.accessToken);
    localStorage.setItem("auth_user", JSON.stringify(value.user));
  }, session);
}

async function exerciseHorizontalTables(page) {
  const regions = page.getByRole("region", { name: /Bảng dữ liệu, cuộn ngang/i });
  for (let index = 0; index < await regions.count(); index += 1) {
    const region = regions.nth(index);
    if (!(await region.isVisible())) continue;
    const isScrollable = await region.evaluate((element) => element.scrollWidth > element.clientWidth + 1);
    if (!isScrollable) continue;
    await region.focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(100);
    expect(await region.evaluate((element) => element.scrollLeft), "keyboard can scroll a wide table").toBeGreaterThan(0);
  }
}

for (const portal of portals) {
  test(`${portal.slug} portal loads and every visible navigation section becomes active and renders`, async ({ page, request }, testInfo) => {
    test.setTimeout(120_000);
    const consoleIssues = [];
    const serverErrors = [];
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type())) consoleIssues.push(`${message.type()}: ${message.text()} ${message.location().url || "unknown"}`);
    });
    page.on("response", (response) => {
      if (response.status() >= 500) serverErrors.push(`${response.status()} ${response.url()}`);
    });

    await authenticate(page, request, portal.email);
    const response = await page.goto(portal.route, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBeLessThan(500);
    await expect(page.locator("main:visible").first()).toBeVisible();
    await page.waitForTimeout(800);

    const prefix = `${testInfo.project.name}-${portal.slug}`;
    await page.screenshot({ path: path.join(evidenceDir, `${prefix}-initial.png`), fullPage: true });

    const workbenchNav = page.getByRole("navigation", { name: /chức năng làm việc/i });
    if (await workbenchNav.count()) {
      const buttons = workbenchNav.getByRole("button").filter({ hasNotText: /đăng xuất/i });
      const buttonCount = await buttons.count();
      for (let index = 0; index < buttonCount; index += 1) {
        await buttons.nth(index).click();
        await page.waitForTimeout(350);
        await expect(page.locator("main:visible").first()).toBeVisible();
        await expect(buttons.nth(index)).toHaveAttribute("aria-current", "page");
        await exerciseHorizontalTables(page);
        await page.screenshot({ path: path.join(evidenceDir, `${prefix}-nav-${index + 1}.png`), fullPage: false });
      }
    } else {
      await page.keyboard.press("Tab");
      await page.screenshot({ path: path.join(evidenceDir, `${prefix}-focus.png`), fullPage: false });
    }

    const accessibility = await new AxeBuilder({ page }).analyze();
    const horizontalOverflow = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth }));
    const blocking = accessibility.violations.filter((item) => ["critical", "serious"].includes(item.impact));
    if (blocking.length) console.log(`PORTAL_AXE ${portal.slug}: ${JSON.stringify(blocking.map((item) => ({ id: item.id, nodes: item.nodes.map((node) => node.target) })))}`);
    if (consoleIssues.length) console.log(`PORTAL_CONSOLE ${portal.slug}: ${JSON.stringify(consoleIssues)}`);
    if (serverErrors.length) console.log(`PORTAL_5XX ${portal.slug}: ${JSON.stringify(serverErrors)}`);
    expect.soft(blocking, `axe ${portal.slug}`).toEqual([]);
    expect.soft(consoleIssues, `console ${portal.slug}`).toEqual([]);
    expect.soft(serverErrors, `5xx ${portal.slug}`).toEqual([]);
    expect.soft(horizontalOverflow.document, `horizontal overflow ${portal.slug}`).toBeLessThanOrEqual(horizontalOverflow.viewport + 1);
  });
}
