import assert from "node:assert/strict";
import test from "node:test";

import {
  WORKBENCH_CORE_OPERATION_IDS,
} from "../../../src/features/workbench-core/logic/api/workbenchCoreOperationIds.js";
import {
  getApiOperation,
} from "../../../src/shared/api/generated/apiOperations.js";

test("workbench-core gateway maps all five backend-owned operations", () => {
  const operationIds = Object.values(
    WORKBENCH_CORE_OPERATION_IDS,
  );

  assert.equal(operationIds.length, 5);
  assert.equal(new Set(operationIds).size, 5);

  for (const operationId of operationIds) {
    const operation = getApiOperation(operationId);
    assert.equal(operation.owner, "workbench-core");
    assert.equal(operation.audience, "operations");
  }
});

test("workbench-core operation IDs preserve compatibility URLs", () => {
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(WORKBENCH_CORE_OPERATION_IDS).map(
        ([key, operationId]) => [
          key,
          getApiOperation(operationId).path,
        ],
      ),
    ),
    {
      getOverview: "/workbench/overview",
      listBranches: "/workbench/branches",
      listNotifications: "/workbench/notifications",
      markAllNotificationsRead:
        "/workbench/notifications/read-all",
      markNotificationRead:
        "/workbench/notifications/{id}/read",
    },
  );
});
