import assert from "node:assert/strict";
import test from "node:test";
import {
  INVENTORY_OPERATION_IDS,
} from "../../../src/features/inventory/logic/api/inventoryOperationIds.js";
import {
  getApiOperation,
} from "../../../src/shared/api/generated/apiOperations.js";

test("inventory gateway maps all twenty backend-owned operations", () => {
  const operationIds = Object.values(INVENTORY_OPERATION_IDS);

  assert.equal(operationIds.length, 20);
  assert.equal(new Set(operationIds).size, 20);

  for (const operationId of operationIds) {
    const operation = getApiOperation(operationId);
    assert.equal(operation.owner, "inventory");
    assert.equal(operation.audience, "operations");
    assert.match(operation.path, /^\/workbench\//);
  }
});

test("inventory operation IDs preserve key workbench-compatible paths", () => {
  assert.deepEqual(
    {
      stock: getApiOperation(
        INVENTORY_OPERATION_IDS.listInventory,
      ).path,
      createStocktaking: getApiOperation(
        INVENTORY_OPERATION_IDS.createStocktaking,
      ).path,
      rejectPick: getApiOperation(
        INVENTORY_OPERATION_IDS.rejectWarehousePickRequest,
      ).path,
    },
    {
      stock: "/workbench/inventory",
      createStocktaking: "/workbench/stocktakings",
      rejectPick:
        "/workbench/warehouse-pick-requests/{type}/{id}/reject",
    },
  );
});
