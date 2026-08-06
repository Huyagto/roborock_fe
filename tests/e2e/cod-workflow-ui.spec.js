import fs from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";

const password = "123456";
const sessionDir = path.resolve("test-results/.auth-sessions");
const evidenceDir = path.resolve("../output/playwright/evidence/cod-workflow");

async function authenticate(page, request, email) {
  await fs.mkdir(sessionDir, { recursive: true });
  const sessionPath = path.join(sessionDir, `${email.replace(/[^a-z0-9]/gi, "-")}.json`);
  let session;
  try {
    session = JSON.parse(await fs.readFile(sessionPath, "utf8"));
  } catch {
    const response = await request.post("http://localhost:5000/api/auth/login", { data: { email, password } });
    expect(response.ok()).toBeTruthy();
    session = (await response.json()).data;
    await fs.writeFile(sessionPath, JSON.stringify(session), "utf8");
  }
  await page.addInitScript((value) => {
    localStorage.setItem("auth_access_token", value.accessToken);
    localStorage.setItem("auth_user", JSON.stringify(value.user));
  }, session);
}

function orderFixture(status) {
  return {
    id: 99001,
    code: "COD-E2E-99001",
    status,
    paymentMethod: "COD",
    totalAmount: 10_000_000,
    shippingFee: 30_000,
    depositAmount: 500_000,
    codAmountDue: 9_500_000,
    depositStatus: "PAID",
    deliveryFailureReason: "Khách từ chối nhận hàng sau ba lần liên hệ",
    outboundShippingCost: 80_000,
    returnShippingCost: 70_000,
    depositForfeitedAmount: 0,
    depositRefundedAmount: 0,
    shippingAddress: "Khách kiểm thử COD | 0900000000 | cod@example.com | 1 Nguyễn Huệ, Quận 1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    branch: { id: 1, name: "Chi Nhánh Bến Nghé" },
    customer: { id: 1, fullName: "Khách kiểm thử COD", email: "cod@example.com", phone: "0900000000" },
    items: [{ id: 1, quantity: 1, price: 9_970_000, product: { id: 1, name: "Roborock kiểm thử", sku: "COD-E2E" } }],
    payments: [{ id: 1, method: "VNPAY", amount: 500_000, status: "SUCCEEDED", purpose: "COD_DEPOSIT" }],
    statusHistories: [],
  };
}

async function mockOnlineOrders(page, initialStatus) {
  let order = orderFixture(initialStatus);
  const payloads = [];
  await page.route("**/api/workbench/online-orders**", async (route) => {
    if (route.request().method() === "PATCH") {
      const payload = route.request().postDataJSON();
      payloads.push(payload);
      order = { ...order, ...payload };
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true, data: order }) });
      return;
    }
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true, data: [order] }) });
  });
  return payloads;
}

test.beforeAll(async () => fs.mkdir(evidenceDir, { recursive: true }));

test("CSKH records a failed COD delivery with auditable costs", async ({ page, request }, testInfo) => {
  await authenticate(page, request, "service@roborock.com");
  const payloads = await mockOnlineOrders(page, "SHIPPING");
  await page.goto("/staff/service-staff?section=onlineOrders&subview=details");
  await expect(page.getByText("Ghi nhận giao COD thất bại")).toBeVisible();
  await page.getByLabel("Lý do khách không nhận hàng").fill("Khách xác nhận không còn nhu cầu nhận hàng");
  await page.getByLabel("Phí giao đi").fill("80000");
  await page.getByLabel("Phí hoàn dự kiến").fill("70000");
  await page.screenshot({ path: path.join(evidenceDir, `${testInfo.project.name}-service-failed-delivery-form.png`), fullPage: true });
  await page.getByRole("button", { name: "Xác nhận giao thất bại" }).click();
  await expect.poll(() => payloads.length).toBe(1);
  expect(payloads[0]).toEqual({ status: "DELIVERY_FAILED", failureReason: "Khách xác nhận không còn nhu cầu nhận hàng", outboundShippingCost: 80000, returnShippingCost: 70000 });
  await page.screenshot({ path: path.join(evidenceDir, `${testInfo.project.name}-service-failed-delivery.png`), fullPage: true });
});

test("Warehouse confirms the returned COD parcel", async ({ page, request }, testInfo) => {
  await authenticate(page, request, "warehouse.q1@roborock.com");
  const payloads = await mockOnlineOrders(page, "RETURNING_TO_WAREHOUSE");
  await page.goto("/staff/warehouse-staff?section=onlineOrders");
  await page.getByRole("button", { name: "Xác nhận kho đã nhận hàng hoàn" }).click();
  await expect.poll(() => payloads.length).toBe(1);
  expect(payloads[0]).toEqual({ status: "RETURNED_TO_WAREHOUSE" });
  await page.screenshot({ path: path.join(evidenceDir, `${testInfo.project.name}-warehouse-returned.png`), fullPage: true });
});

test("Supervisor reviews costs and settles the full COD deposit", async ({ page, request }, testInfo) => {
  await authenticate(page, request, "supervisor.q1@roborock.com");
  const payloads = await mockOnlineOrders(page, "DEPOSIT_REVIEW");
  await page.goto("/admin/supervisor?section=onlineOrders");
  await page.getByRole("button", { name: "Xem chi tiết đơn online #99001" }).click();
  await expect(page.getByText("Quyết định tiền cọc COD")).toBeVisible();
  await expect(page.getByLabel("Khấu trừ từ cọc")).toHaveValue("150000");
  await expect(page.getByLabel("Hoàn lại khách")).toHaveValue(/350[.,]?000 đ/);
  await page.getByLabel("Lý do quyết định").fill("Khấu trừ đúng phí giao và hoàn hàng thực tế");
  const horizontalOverflow = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth }));
  expect(horizontalOverflow.document).toBeLessThanOrEqual(horizontalOverflow.viewport + 1);
  await page.screenshot({ path: path.join(evidenceDir, `${testInfo.project.name}-supervisor-deposit-review-form.png`), fullPage: true });
  await page.getByRole("button", { name: "Duyệt quyết toán cọc" }).click();
  await expect.poll(() => payloads.length).toBe(1);
  expect(payloads[0]).toEqual({ status: "CANCELLED", depositForfeitedAmount: 150000, depositRefundedAmount: 350000, decisionNote: "Khấu trừ đúng phí giao và hoàn hàng thực tế" });
  await page.screenshot({ path: path.join(evidenceDir, `${testInfo.project.name}-supervisor-deposit-review.png`), fullPage: true });
});
