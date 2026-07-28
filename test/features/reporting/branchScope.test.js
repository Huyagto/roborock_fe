import assert from "node:assert/strict";
import test from "node:test";
import { isSupervisorTransferTask } from "../../../src/features/reporting/logic/model/branchScope.js";

const transfer = {
  status: "IN_TRANSIT",
  fromWarehouse: { branch: { id: 2 } },
  toWarehouse: { branch: { id: 1 } },
};

test("only the receiving supervisor gets an in-transit receiver assignment task", () => {
  assert.equal(isSupervisorTransferTask(transfer, [1]), true);
  assert.equal(isSupervisorTransferTask(transfer, [2]), false);
});

test("only the source supervisor gets a pending transfer approval task", () => {
  const pendingTransfer = { ...transfer, status: "WAITING_SOURCE_SUPERVISOR" };
  assert.equal(isSupervisorTransferTask(pendingTransfer, [2]), true);
  assert.equal(isSupervisorTransferTask(pendingTransfer, [1]), false);
});
