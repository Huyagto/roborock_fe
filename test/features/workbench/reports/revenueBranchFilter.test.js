import assert from "node:assert/strict";
import test from "node:test";

import {
  filterRevenueOrdersByBranch,
  getReportRevenueSourceOrders,
} from "../../../../src/features/workbench/sections/reports/model/analyticsSelectors.js";

const posOrder = {
  id: 1,
  status: "PAID",
  totalAmount: 1_000_000,
  createdAt: "2026-07-20T10:00:00.000Z",
  branch: { id: 10, name: "Chi nhánh A" },
};

const onlineOrder = {
  id: 2,
  status: "DELIVERED",
  totalAmount: 2_000_000,
  createdAt: "2026-07-21T10:00:00.000Z",
  branch: { id: 20, name: "Chi nhánh B" },
};

test("revenue source includes eligible POS and online orders", () => {
  const rows = getReportRevenueSourceOrders({ posOrders: [posOrder], onlineOrders: [onlineOrder] });

  assert.deepEqual(rows.map((row) => row.__channel), ["POS", "ONLINE"]);
});

test("branch filter supports one branch and the all-branches option", () => {
  const rows = getReportRevenueSourceOrders({ posOrders: [posOrder], onlineOrders: [onlineOrder] });

  assert.deepEqual(filterRevenueOrdersByBranch(rows, "20"), [{ ...onlineOrder, __channel: "ONLINE" }]);
  assert.deepEqual(filterRevenueOrdersByBranch(rows, ""), rows);
});
