import assert from "node:assert/strict";
import test from "node:test";
import {
  PROCUREMENT_OPERATION_IDS,
} from "../../../src/features/procurement/logic/api/procurementOperationIds.js";
import {
  getApiOperation,
} from "../../../src/shared/api/generated/apiOperations.js";

test("procurement gateway maps all seven backend-owned operations", () => {
  const operationIds = Object.values(PROCUREMENT_OPERATION_IDS);

  assert.equal(operationIds.length, 7);
  assert.equal(new Set(operationIds).size, 7);

  for (const operationId of operationIds) {
    const operation = getApiOperation(operationId);
    assert.equal(operation.owner, "procurement");
    assert.equal(operation.audience, "operations");
    assert.match(operation.path, /^\/workbench\//);
  }
});

test("procurement operation IDs preserve compatibility URLs", () => {
  assert.deepEqual(
    {
      list: getApiOperation(
        PROCUREMENT_OPERATION_IDS.listRequests,
      ).path,
      update: getApiOperation(
        PROCUREMENT_OPERATION_IDS.updateRequestStatus,
      ).path,
      history: getApiOperation(
        PROCUREMENT_OPERATION_IDS.listApprovalHistory,
      ).path,
    },
    {
      list: "/workbench/procurement-requests",
      update: "/workbench/procurement-requests/{id}/status",
      history: "/workbench/approval-history/procurement",
    },
  );
});
