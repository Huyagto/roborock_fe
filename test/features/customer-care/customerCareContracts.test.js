import assert from "node:assert/strict";
import test from "node:test";

import {
  CUSTOMER_CARE_OPERATION_IDS,
} from "../../../src/features/customer-care/logic/api/customerCareOperationIds.js";
import {
  getApiOperation,
} from "../../../src/shared/api/generated/apiOperations.js";

test("customer-care gateway maps all ten backend-owned operations", () => {
  const operationIds = Object.values(
    CUSTOMER_CARE_OPERATION_IDS,
  );

  assert.equal(operationIds.length, 10);
  assert.equal(new Set(operationIds).size, 10);

  for (const operationId of operationIds) {
    const operation = getApiOperation(operationId);
    assert.equal(operation.owner, "customer-care");
    assert.equal(operation.audience, "operations");
  }
});

test("customer-care operation IDs preserve compatibility URLs", () => {
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(CUSTOMER_CARE_OPERATION_IDS).map(
        ([key, operationId]) => [
          key,
          getApiOperation(operationId).path,
        ],
      ),
    ),
    {
      listOnlineOrders: "/workbench/online-orders",
      updateOnlineOrderStatus:
        "/workbench/online-orders/{id}/status",
      updateOnlineOrderDetails:
        "/workbench/online-orders/{id}/details",
      listCustomers: "/workbench/customers",
      createCustomer: "/workbench/customers",
      updateCustomer: "/workbench/customers/{id}",
      getCustomerHistory:
        "/workbench/customers/{id}/history",
      listTickets: "/workbench/customer-tickets",
      createTicket: "/workbench/customer-tickets",
      updateTicketStatus:
        "/workbench/customer-tickets/{id}/status",
    },
  );
});
