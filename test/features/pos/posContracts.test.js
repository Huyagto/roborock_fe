import assert from "node:assert/strict";
import test from "node:test";
import {
  POS_OPERATION_IDS,
} from "../../../src/features/pos/logic/api/posOperationIds.js";
import {
  getApiOperation,
} from "../../../src/shared/api/generated/apiOperations.js";

test("POS gateway maps all six backend-owned operations", () => {
  const operationIds = Object.values(POS_OPERATION_IDS);

  assert.equal(operationIds.length, 6);
  assert.equal(new Set(operationIds).size, 6);

  for (const operationId of operationIds) {
    const operation = getApiOperation(operationId);
    assert.equal(operation.owner, "pos");
    assert.equal(operation.audience, "operations");
    assert.match(operation.path, /^\/workbench\/pos-/);
  }
});

test("POS operation IDs preserve compatibility URLs", () => {
  assert.deepEqual(
    {
      list: getApiOperation(POS_OPERATION_IDS.listOrders).path,
      create: getApiOperation(POS_OPERATION_IDS.createSale).path,
      update: getApiOperation(
        POS_OPERATION_IDS.updateOrderStatus,
      ).path,
      cancel: getApiOperation(POS_OPERATION_IDS.cancelOrder).path,
      invoice: getApiOperation(
        POS_OPERATION_IDS.getOrderInvoice,
      ).path,
      exportInvoice: getApiOperation(
        POS_OPERATION_IDS.exportOrderInvoice,
      ).path,
    },
    {
      list: "/workbench/pos-orders",
      create: "/workbench/pos-sales",
      update: "/workbench/pos-orders/{id}/status",
      cancel: "/workbench/pos-orders/{id}/cancel",
      invoice: "/workbench/pos-orders/{id}/invoice",
      exportInvoice:
        "/workbench/pos-orders/{id}/invoice-export",
    },
  );
});
