import assert from "node:assert/strict";
import test from "node:test";
import {
  API_CONTRACT_BASE_PATH,
  API_CONTRACT_SOURCE_HASH,
  API_OPERATIONS,
  buildApiOperationPath,
  getApiOperation,
} from "../../../src/shared/api/generated/apiOperations.js";
import { checkApiContracts } from "../../../scripts/sync-api-contracts.mjs";

test("generated catalog operations retain backend ownership and stable paths", () => {
  assert.equal(API_CONTRACT_BASE_PATH, "/api");
  assert.match(API_CONTRACT_SOURCE_HASH, /^sha256:[a-f0-9]{64}$/);
  assert.ok(Object.keys(API_OPERATIONS).length >= 77);

  const listProducts = getApiOperation(
    "catalog.storefront.products.list",
  );
  assert.deepEqual(
    {
      owner: listProducts.owner,
      audience: listProducts.audience,
      auth: listProducts.auth,
      method: listProducts.method,
      path: listProducts.path,
    },
    {
      owner: "catalog",
      audience: "storefront",
      auth: "public",
      method: "GET",
      path: "/client/products",
    },
  );
  assert.equal(Object.isFrozen(listProducts), true);

  const getOrder = getApiOperation("orders.storefront.getById");
  assert.deepEqual(
    {
      owner: getOrder.owner,
      audience: getOrder.audience,
      auth: getOrder.auth,
      method: getOrder.method,
      path: getOrder.path,
    },
    {
      owner: "orders",
      audience: "storefront",
      auth: "customer",
      method: "GET",
      path: "/client/orders/{id}",
    },
  );
});

test("operation path builder encodes params and rejects incomplete calls", () => {
  assert.equal(
    buildApiOperationPath("catalog.storefront.products.list"),
    "/client/products",
  );
  assert.equal(
    buildApiOperationPath(
      "catalog.storefront.products.getBySlug",
      { slug: "roborock q10/pf+" },
    ),
    "/client/products/roborock%20q10%2Fpf%2B",
  );
  assert.equal(
    buildApiOperationPath("orders.storefront.getById", { id: 42 }),
    "/client/orders/42",
  );
  assert.equal(
    buildApiOperationPath("orders.storefront.create"),
    "/client/orders",
  );
  assert.equal(
    buildApiOperationPath("cart.storefront.items.remove", { productId: 9 }),
    "/cart/items/9",
  );
  assert.equal(
    buildApiOperationPath("payment.storefront.zalopay.create"),
    "/payment/zalopay/create",
  );
  assert.equal(
    buildApiOperationPath("content.storefront.pageSections.getByKey", {
      key: "home.hero/banner",
    }),
    "/client/page-sections/home.hero%2Fbanner",
  );
  assert.equal(
    buildApiOperationPath("locations.storefront.branches.list"),
    "/client/branches",
  );
  assert.equal(
    buildApiOperationPath("notifications.storefront.markRead", { id: 17 }),
    "/client/notifications/17/read",
  );
  assert.equal(
    buildApiOperationPath(
      "support.storefront.tickets.getByReference",
      { reference: "BH 2026/001" },
    ),
    "/client/tickets/BH%202026%2F001",
  );
  assert.equal(
    buildApiOperationPath(
      "support.storefront.tickets.attachments.upload",
      { id: 21 },
    ),
    "/client/tickets/21/attachments",
  );
  assert.equal(
    buildApiOperationPath(
      "reporting.operations.branchReports.send",
    ),
    "/workbench/branch-reports/send",
  );
  assert.equal(
    buildApiOperationPath(
      "transfers.operations.discrepancies.resolve",
      { id: 9, discrepancyId: 3 },
    ),
    "/workbench/transfers/9/discrepancies/3/resolve",
  );
  assert.equal(
    buildApiOperationPath(
      "inventory.operations.pickRequests.complete",
      { type: "online", id: 12 },
    ),
    "/workbench/warehouse-pick-requests/online/12/complete",
  );
  assert.equal(
    buildApiOperationPath(
      "procurement.operations.requests.internalTransfer.create",
      { id: 23 },
    ),
    "/workbench/procurement-requests/23/internal-transfer",
  );
  assert.throws(
    () =>
      buildApiOperationPath(
        "catalog.storefront.products.getBySlug",
      ),
    /Missing path parameter "slug"/,
  );
  assert.throws(
    () => getApiOperation("catalog.storefront.products.missing"),
    /Unknown API operation/,
  );
});

test("generated frontend operations match the pinned backend manifest", async () => {
  await assert.doesNotReject(() => checkApiContracts());
});
