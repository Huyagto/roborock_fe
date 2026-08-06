import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import { expect, test } from "@playwright/test";

const execFileAsync = promisify(execFile);
const backendDir = path.resolve("../roborock_be");
const fixtureScript = path.join(backendDir, "scripts/cod-e2e-fixture.mjs");
let fixture;

async function fixtureCommand(action, id) {
  const args = ["--import", "./register-alias.mjs", fixtureScript, action, ...(id ? [String(id)] : [])];
  const { stdout } = await execFileAsync(process.execPath, args, { cwd: backendDir, timeout: 30_000 });
  const line = stdout.split(/\r?\n/).find((item) => item.startsWith("COD_E2E_RESULT="));
  if (!line) throw new Error(`Missing fixture result: ${stdout}`);
  return JSON.parse(line.slice("COD_E2E_RESULT=".length));
}

async function login(request, email) {
  const response = await request.post("http://localhost:5000/api/auth/login", { data: { email, password: "123456" } });
  expect(response.ok(), `login ${email}`).toBeTruthy();
  return (await response.json()).data.accessToken;
}

async function transition(request, token, orderId, payload) {
  const response = await request.patch(`http://localhost:5000/api/workbench/online-orders/${orderId}/status`, {
    headers: { Authorization: `Bearer ${token}` },
    data: payload,
  });
  expect(response.ok(), `${payload.status}: ${await response.text()}`).toBeTruthy();
  return (await response.json()).data;
}

test.beforeAll(async () => { fixture = await fixtureCommand("setup"); });
test.afterAll(async () => { if (fixture?.id) await fixtureCommand("cleanup", fixture.id); });

test("COD failure completes the real CSKH → Warehouse → Supervisor API and database round trip", async ({ request }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "API/database round trip is viewport-independent");
  const serviceToken = await login(request, "service@roborock.com");
  const warehouseToken = await login(request, "warehouse.q1@roborock.com");
  const supervisorToken = await login(request, "supervisor.q1@roborock.com");

  await transition(request, serviceToken, fixture.id, { status: "DELIVERY_FAILED", failureReason: "Khách không nhận hàng E2E", outboundShippingCost: 80_000, returnShippingCost: 70_000 });
  await transition(request, serviceToken, fixture.id, { status: "RETURNING_TO_WAREHOUSE" });
  await transition(request, warehouseToken, fixture.id, { status: "RETURNED_TO_WAREHOUSE" });
  await transition(request, warehouseToken, fixture.id, { status: "DEPOSIT_REVIEW" });
  await transition(request, supervisorToken, fixture.id, { status: "CANCELLED", depositForfeitedAmount: 150_000, depositRefundedAmount: 350_000, decisionNote: "Khấu trừ phí giao nhận E2E" });

  const persisted = await fixtureCommand("inspect", fixture.id);
  expect(persisted).toMatchObject({
    status: "CANCELLED",
    deliveryFailureReason: "Khách không nhận hàng E2E",
    outboundShippingCost: "80000",
    returnShippingCost: "70000",
    depositForfeitedAmount: "150000",
    depositRefundedAmount: "350000",
    depositDecisionNote: "Khấu trừ phí giao nhận E2E",
  });
  expect(persisted.statusHistories.map((entry) => entry.newStatus)).toEqual([
    "DELIVERY_FAILED", "RETURNING_TO_WAREHOUSE", "RETURNED_TO_WAREHOUSE", "DEPOSIT_REVIEW", "CANCELLED",
  ]);
});
