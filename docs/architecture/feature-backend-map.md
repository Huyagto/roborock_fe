# FE - BE operation map

This document is the human-readable entry point for tracing a screen to its
backend owner. The generated contract remains the source of truth.

## How to trace a request

```text
app route
  -> feature/components (client-facing orchestration)
  -> feature/logic (hook/controller)
  -> feature/logic/api/*Gateway.js
  -> stable operationId
  -> BE modules/<domain>/contract
  -> route -> controller -> service -> repository
```

Do not add a new feature request directly to `shared/api/endpoints.js`. Add an
operation contract in the owning backend domain, regenerate the manifest, sync
the frontend artifact, and call it from the feature gateway.

## Frontend ownership

`workbench` is only the role-aware page shell. Domain code must not import from
it. The shell may compose these independently owned features:

| FE owner | Client-facing component entry | Logic/API owner | BE owner |
| --- | --- | --- | --- |
| `content` | `components/management/ContentSection.jsx` | `logic/management/*` | `modules/content-management` |
| `system-admin` | `components/*` | `logic/hooks`, `logic/data`, `permissionsApi` | `modules/access-management` |
| `after-sales` | `components/technical/*` | `logic/technical/*` | `modules/after-sales`, `modules/tech` |
| `operational-workflows` | `components/WorkflowDomainSection.jsx` | `logic/api/workflowGateway.js` | `modules/stock-replenishment`, `modules/purchase-orders`, `modules/after-sales`, `modules/supplier-returns` |
| `operations` | `components/*` | `logic/hooks`, `logic/api/operationsGateway.js` | `modules/inventory`, `modules/procurement`, `modules/reporting`, `modules/payment` |
| `executive` | composed by the workbench shell | `logic/api/executiveGateway.js` | `modules/bod` |
| `workbench-core` | composed by `workbench` | `logic/api/workbenchCoreGateway.js` | `modules/workbench-core` |
| `workbench` | `components/shell/RoleWorkbenchPage.jsx` | `logic/shell/*` only | no business-domain module |

Within a feature, `components` owns client-facing composition, `ui` contains
smaller presentation pieces, `logic` contains hooks/models/validation/API
gateways, and `styles` contains feature-owned CSS. Reusable operational
primitives live in `shared/ui/operations`.

## Migrated operations

| FE feature | FE gateway | operationId | Method and preserved URL | BE owner |
| --- | --- | --- | --- | --- |
| `catalog` | `logic/api/catalogGateway.js` | `catalog.storefront.products.list` | `GET /api/client/products` | `modules/catalog` |
| `catalog` | `logic/api/catalogGateway.js` | `catalog.storefront.products.getBySlug` | `GET /api/client/products/{slug}` | `modules/catalog` |
| `catalog` | `logic/api/catalogGateway.js` | `catalog.storefront.categories.list` | `GET /api/client/categories` | `modules/catalog` |
| `orders` | `logic/api/ordersGateway.js` | `orders.storefront.list` | `GET /api/client/orders` | `modules/orders` |
| `orders` | `logic/api/ordersGateway.js` | `orders.storefront.getById` | `GET /api/client/orders/{id}` | `modules/orders` |
| `orders` | `logic/api/ordersGateway.js` | `orders.storefront.create` | `POST /api/client/orders` | `modules/orders` |
| `cart` | `logic/api/cartGateway.js` | `cart.storefront.get` | `GET /api/cart` | `modules/cart` |
| `cart` | `logic/api/cartGateway.js` | `cart.storefront.items.add` | `POST /api/cart/items` | `modules/cart` |
| `cart` | `logic/api/cartGateway.js` | `cart.storefront.items.update` | `PATCH /api/cart/items` | `modules/cart` |
| `cart` | `logic/api/cartGateway.js` | `cart.storefront.items.remove` | `DELETE /api/cart/items/{productId}` | `modules/cart` |
| `cart` | `logic/api/cartGateway.js` | `cart.storefront.clear` | `DELETE /api/cart` | `modules/cart` |
| `payment` | `logic/api/paymentGateway.js` | `payment.storefront.zalopay.create` | `POST /api/payment/zalopay/create` | `modules/payment` |
| `payment` | `logic/api/paymentGateway.js` | `payment.storefront.vnpay.create` | `POST /api/payment/vnpay/create` | `modules/payment` |
| `operations` | `logic/api/operationsGateway.js` | `payment.operations.reconcile` | `POST /api/payment/reconcile` | `modules/payment` |
| `operations` | `logic/api/operationsGateway.js` | `payment.operations.reconciliationRuns.list` | `GET /api/payment/reconciliation-runs` | `modules/payment` |
| `content` | `logic/api/contentGateway.js` | `content.storefront.pageSections.list` | `GET /api/client/page-sections` | `modules/content` |
| `content` | `logic/api/contentGateway.js` | `content.storefront.pageSections.getByKey` | `GET /api/client/page-sections/{key}` | `modules/content` |
| `content` | `logic/api/contentGateway.js` | `content.storefront.banners.list` | `GET /api/client/banners` | `modules/content` |
| `content` | `logic/api/contentGateway.js` | `content.storefront.videos.list` | `GET /api/client/videos` | `modules/content` |
| `locations` | `logic/api/locationsGateway.js` | `locations.storefront.branches.list` | `GET /api/client/branches` | `modules/locations` |
| `notifications` | `logic/api/notificationsGateway.js` | `notifications.storefront.list` | `GET /api/client/notifications` | `modules/notifications` |
| `notifications` | `logic/api/notificationsGateway.js` | `notifications.storefront.markAllRead` | `PATCH /api/client/notifications/read-all` | `modules/notifications` |
| `notifications` | `logic/api/notificationsGateway.js` | `notifications.storefront.markRead` | `PATCH /api/client/notifications/{id}/read` | `modules/notifications` |
| `notifications` | `logic/api/notificationsGateway.js` | `notifications.storefront.update` | `PATCH /api/client/notifications/{id}` | `modules/notifications` |
| `support` | `logic/api/supportGateway.js` | `support.storefront.tickets.list` | `GET /api/client/tickets` | `modules/support` |
| `support` | `logic/api/supportGateway.js` | `support.storefront.tickets.getByReference` | `GET /api/client/tickets/{reference}` | `modules/support` |
| `support` | `logic/api/supportGateway.js` | `support.storefront.tickets.create` | `POST /api/client/tickets` | `modules/support` |
| `support` | `logic/api/supportGateway.js` | `support.storefront.tickets.attachments.list` | `GET /api/client/tickets/{id}/attachments` | `modules/support` |
| `support` | `logic/api/supportGateway.js` | `support.storefront.tickets.attachments.upload` | `POST /api/client/tickets/{id}/attachments` | `modules/support` |
| `reporting` | `logic/api/reportingGateway.js` | `reporting.operations.staffSales.get` | `GET /api/workbench/reports/staff-sales` | `modules/reporting` |
| `reporting` | `logic/api/reportingGateway.js` | `reporting.operations.branchPerformance.get` | `GET /api/workbench/reports/branch-performance` | `modules/reporting` |
| `reporting` | `logic/api/reportingGateway.js` | `reporting.operations.slowMovingInventory.get` | `GET /api/workbench/reports/slow-moving-inventory` | `modules/reporting` |
| `reporting` | `logic/api/reportingGateway.js` | `reporting.operations.branchReports.send` | `POST /api/workbench/branch-reports/send` | `modules/reporting` |
| `transfers` | `logic/api/transfersGateway.js` | `transfers.operations.list` | `GET /api/workbench/transfers` | `modules/transfers` |
| `transfers` | `logic/api/transfersGateway.js` | `transfers.operations.getById` | `GET /api/workbench/transfers/{id}` | `modules/transfers` |
| `transfers` | `logic/api/transfersGateway.js` | `transfers.operations.create` | `POST /api/workbench/transfers` | `modules/transfers` |
| `transfers` | `logic/api/transfersGateway.js` | `transfers.operations.updateStatus` | `PATCH /api/workbench/transfers/{id}/status` | `modules/transfers` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.warehouses.list` | `GET /api/workbench/warehouses` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.stock.list` | `GET /api/workbench/inventory` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.stockHistory.list` | `GET /api/workbench/inventory-history` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.alerts.lowStock.list` | `GET /api/workbench/inventory-alerts/low-stock` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.allocations.list` | `GET /api/workbench/inventory-allocations` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.allocations.act` | `POST /api/workbench/inventory-allocations/{id}/action` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.importReceipts.list` | `GET /api/workbench/import-receipts` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.stocktakings.list` | `GET /api/workbench/stocktakings` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.stocktakings.create` | `POST /api/workbench/stocktakings` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.stocktakings.updateStatus` | `PATCH /api/workbench/stocktakings/{id}/status` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.faultyProducts.list` | `GET /api/workbench/faulty-products` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.faultyProducts.create` | `POST /api/workbench/faulty-products` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.faultyProducts.updateStatus` | `PATCH /api/workbench/faulty-products/{id}/status` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.faultyProducts.escalate` | `POST /api/workbench/faulty-products/escalations` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.stocktakingDiscrepancies.list` | `GET /api/workbench/stocktaking-discrepancies` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.stocktakingDiscrepancies.report` | `POST /api/workbench/stocktakings/{id}/discrepancy-report` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.stocktakingDiscrepancies.review` | `PATCH /api/workbench/stocktakings/{id}/discrepancy-review` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.pickRequests.list` | `GET /api/workbench/warehouse-pick-requests` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.pickRequests.complete` | `PATCH /api/workbench/warehouse-pick-requests/{type}/{id}/complete` | `modules/inventory` |
| `inventory` | `logic/api/inventoryGateway.js` | `inventory.operations.pickRequests.reject` | `PATCH /api/workbench/warehouse-pick-requests/{type}/{id}/reject` | `modules/inventory` |
| `procurement` | `logic/api/procurementGateway.js` | `procurement.operations.requests.list` | `GET /api/workbench/procurement-requests` | `modules/procurement` |
| `procurement` | `logic/api/procurementGateway.js` | `procurement.operations.requests.getById` | `GET /api/workbench/procurement-requests/{id}` | `modules/procurement` |
| `procurement` | `logic/api/procurementGateway.js` | `procurement.operations.requests.create` | `POST /api/workbench/procurement-requests` | `modules/procurement` |
| `procurement` | `logic/api/procurementGateway.js` | `procurement.operations.requests.updateStatus` | `PATCH /api/workbench/procurement-requests/{id}/status` | `modules/procurement` |
| `procurement` | `logic/api/procurementGateway.js` | `procurement.operations.requests.sourceOptions.list` | `GET /api/workbench/procurement-requests/{id}/source-options` | `modules/procurement` |
| `procurement` | `logic/api/procurementGateway.js` | `procurement.operations.requests.internalTransfer.create` | `POST /api/workbench/procurement-requests/{id}/internal-transfer` | `modules/procurement` |
| `procurement` | `logic/api/procurementGateway.js` | `procurement.operations.approvalHistory.list` | `GET /api/workbench/approval-history/procurement` | `modules/procurement` |
| `pos` | `logic/api/posGateway.js` | `pos.operations.orders.list` | `GET /api/workbench/pos-orders` | `modules/pos` |
| `pos` | `logic/api/posGateway.js` | `pos.operations.sales.create` | `POST /api/workbench/pos-sales` | `modules/pos` |
| `pos` | `logic/api/posGateway.js` | `pos.operations.orders.updateStatus` | `PATCH /api/workbench/pos-orders/{id}/status` | `modules/pos` |
| `pos` | `logic/api/posGateway.js` | `pos.operations.orders.cancel` | `POST /api/workbench/pos-orders/{id}/cancel` | `modules/pos` |
| `pos` | `logic/api/posGateway.js` | `pos.operations.orders.invoice.get` | `GET /api/workbench/pos-orders/{id}/invoice` | `modules/pos` |
| `pos` | `logic/api/posGateway.js` | `pos.operations.orders.invoice.export` | `GET /api/workbench/pos-orders/{id}/invoice-export` | `modules/pos` |
| `customer-care` | `logic/api/customerCareGateway.js` | `customerCare.operations.onlineOrders.list` | `GET /api/workbench/online-orders` | `modules/customer-care` |
| `customer-care` | `logic/api/customerCareGateway.js` | `customerCare.operations.onlineOrders.updateStatus` | `PATCH /api/workbench/online-orders/{id}/status` | `modules/customer-care` |
| `customer-care` | `logic/api/customerCareGateway.js` | `customerCare.operations.onlineOrders.updateDetails` | `PATCH /api/workbench/online-orders/{id}/details` | `modules/customer-care` |
| `customer-care` | `logic/api/customerCareGateway.js` | `customerCare.operations.customers.list` | `GET /api/workbench/customers` | `modules/customer-care` |
| `customer-care` | `logic/api/customerCareGateway.js` | `customerCare.operations.customers.create` | `POST /api/workbench/customers` | `modules/customer-care` |
| `customer-care` | `logic/api/customerCareGateway.js` | `customerCare.operations.customers.update` | `PATCH /api/workbench/customers/{id}` | `modules/customer-care` |
| `customer-care` | `logic/api/customerCareGateway.js` | `customerCare.operations.customers.history.get` | `GET /api/workbench/customers/{id}/history` | `modules/customer-care` |
| `customer-care` | `logic/api/customerCareGateway.js` | `customerCare.operations.tickets.list` | `GET /api/workbench/customer-tickets` | `modules/customer-care` |
| `customer-care` | `logic/api/customerCareGateway.js` | `customerCare.operations.tickets.create` | `POST /api/workbench/customer-tickets` | `modules/customer-care` |
| `customer-care` | `logic/api/customerCareGateway.js` | `customerCare.operations.tickets.updateStatus` | `PATCH /api/workbench/customer-tickets/{id}/status` | `modules/customer-care` |
| `workbench-core` | `logic/api/workbenchCoreGateway.js` | `workbenchCore.operations.overview.get` | `GET /api/workbench/overview` | `modules/workbench-core` |
| `workbench-core` | `logic/api/workbenchCoreGateway.js` | `workbenchCore.operations.branches.list` | `GET /api/workbench/branches` | `modules/workbench-core` |
| `workbench-core` | `logic/api/workbenchCoreGateway.js` | `workbenchCore.operations.notifications.list` | `GET /api/workbench/notifications` | `modules/workbench-core` |
| `workbench-core` | `logic/api/workbenchCoreGateway.js` | `workbenchCore.operations.notifications.markAllRead` | `PATCH /api/workbench/notifications/read-all` | `modules/workbench-core` |
| `workbench-core` | `logic/api/workbenchCoreGateway.js` | `workbenchCore.operations.notifications.markRead` | `PATCH /api/workbench/notifications/{id}/read` | `modules/workbench-core` |

`orders.storefront.listMine` preserves the compatibility alias
`GET /api/client/orders/me`; the current FE uses the canonical list operation.

## Contract workflow

From `roborock_be`:

```bash
npm run contracts:generate
npm run contracts:check
```

From `roborock_fe`:

```bash
npm run contracts:sync
npm run contracts:check
```

Generated files:

- BE: `contracts/generated/api-manifest.json`
- FE: `src/shared/api/generated/apiOperations.js`

Generated files must not be edited manually.
