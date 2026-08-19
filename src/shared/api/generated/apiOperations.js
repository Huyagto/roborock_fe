// Generated API operation definitions.
// Do not edit it manually. Run npm run contracts:sync instead.

function deepFreeze(value) {
  if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
  Object.values(value).forEach(deepFreeze);
  return Object.freeze(value);
}

const operationList = [
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "DELETE",
    "operationId": "cart.storefront.clear",
    "owner": "cart",
    "path": "/cart",
    "response": {
      "data": {
        "$ref": "#/schemas/CartStorefrontData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/cart/contract/cart-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "GET",
    "operationId": "cart.storefront.get",
    "owner": "cart",
    "path": "/cart",
    "response": {
      "data": {
        "$ref": "#/schemas/CartStorefrontData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/cart/contract/cart-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "POST",
    "operationId": "cart.storefront.items.add",
    "owner": "cart",
    "path": "/cart/items",
    "request": {
      "body": {
        "$ref": "#/schemas/CartStorefrontAddItemBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CartStorefrontData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/cart/contract/cart-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "DELETE",
    "operationId": "cart.storefront.items.remove",
    "owner": "cart",
    "path": "/cart/items/{productId}",
    "request": {
      "params": {
        "$ref": "#/schemas/CartStorefrontProductIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CartStorefrontData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/cart/contract/cart-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "PATCH",
    "operationId": "cart.storefront.items.update",
    "owner": "cart",
    "path": "/cart/items",
    "request": {
      "body": {
        "$ref": "#/schemas/CartStorefrontUpdateItemBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CartStorefrontData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/cart/contract/cart-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "public",
    "method": "GET",
    "operationId": "catalog.storefront.categories.getBySlug",
    "owner": "catalog",
    "path": "/client/categories/{slug}",
    "request": {
      "params": {
        "$ref": "#/schemas/CatalogSlugParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CatalogCategoryDetailData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/catalog/contract/catalog-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "public",
    "method": "GET",
    "operationId": "catalog.storefront.categories.list",
    "owner": "catalog",
    "path": "/client/categories",
    "request": {
      "query": {
        "$ref": "#/schemas/CatalogCategoryListQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CatalogCategoryListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/catalog/contract/catalog-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "public",
    "method": "GET",
    "operationId": "catalog.storefront.products.getBySlug",
    "owner": "catalog",
    "path": "/client/products/{slug}",
    "request": {
      "params": {
        "$ref": "#/schemas/CatalogSlugParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CatalogProductDetailData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/catalog/contract/catalog-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "public",
    "method": "GET",
    "operationId": "catalog.storefront.products.list",
    "owner": "catalog",
    "path": "/client/products",
    "request": {
      "query": {
        "$ref": "#/schemas/CatalogProductListQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CatalogProductListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/catalog/contract/catalog-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "public",
    "method": "GET",
    "operationId": "content.storefront.banners.list",
    "owner": "content",
    "path": "/client/banners",
    "request": {
      "query": {
        "$ref": "#/schemas/ContentStorefrontBannerListQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ContentStorefrontBannerListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/content/contract/content-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "public",
    "method": "GET",
    "operationId": "content.storefront.pageSections.getByKey",
    "owner": "content",
    "path": "/client/page-sections/{key}",
    "request": {
      "params": {
        "$ref": "#/schemas/ContentStorefrontPageSectionKeyParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ContentStorefrontPageSectionDetailData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/content/contract/content-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "public",
    "method": "GET",
    "operationId": "content.storefront.pageSections.list",
    "owner": "content",
    "path": "/client/page-sections",
    "request": {
      "query": {
        "$ref": "#/schemas/ContentStorefrontPageSectionListQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ContentStorefrontPageSectionListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/content/contract/content-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "public",
    "method": "GET",
    "operationId": "content.storefront.videos.list",
    "owner": "content",
    "path": "/client/videos",
    "request": {
      "query": {
        "$ref": "#/schemas/ContentStorefrontVideoListQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ContentStorefrontVideoListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/content/contract/content-storefront.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:customer.update",
    "method": "POST",
    "operationId": "customerCare.operations.customers.create",
    "owner": "customer-care",
    "path": "/workbench/customers",
    "request": {
      "body": {
        "$ref": "#/schemas/CustomerCareCustomerCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CustomerCareCustomerData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/customer-care/contract/customer-care-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:customer.read",
    "method": "GET",
    "operationId": "customerCare.operations.customers.history.get",
    "owner": "customer-care",
    "path": "/workbench/customers/{id}/history",
    "request": {
      "params": {
        "$ref": "#/schemas/CustomerCareIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CustomerCareHistoryData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/customer-care/contract/customer-care-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:customer.read",
    "method": "GET",
    "operationId": "customerCare.operations.customers.list",
    "owner": "customer-care",
    "path": "/workbench/customers",
    "request": {
      "query": {
        "$ref": "#/schemas/CustomerCareCustomerQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CustomerCareCustomerListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/customer-care/contract/customer-care-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:customer.update",
    "method": "PATCH",
    "operationId": "customerCare.operations.customers.update",
    "owner": "customer-care",
    "path": "/workbench/customers/{id}",
    "request": {
      "body": {
        "$ref": "#/schemas/CustomerCareCustomerUpdateBody"
      },
      "params": {
        "$ref": "#/schemas/CustomerCareIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CustomerCareCustomerData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/customer-care/contract/customer-care-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:online_order.read|analytics.read",
    "method": "GET",
    "operationId": "customerCare.operations.onlineOrders.list",
    "owner": "customer-care",
    "path": "/workbench/online-orders",
    "request": {
      "query": {
        "$ref": "#/schemas/CustomerCareStatusQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CustomerCareOnlineOrderListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/customer-care/contract/customer-care-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:online_order.update",
    "method": "PATCH",
    "operationId": "customerCare.operations.onlineOrders.updateDetails",
    "owner": "customer-care",
    "path": "/workbench/online-orders/{id}/details",
    "request": {
      "body": {
        "$ref": "#/schemas/CustomerCareOnlineOrderDetailsBody"
      },
      "params": {
        "$ref": "#/schemas/CustomerCareIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CustomerCareOnlineOrderData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/customer-care/contract/customer-care-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:online_order.update",
    "method": "PATCH",
    "operationId": "customerCare.operations.onlineOrders.updateStatus",
    "owner": "customer-care",
    "path": "/workbench/online-orders/{id}/status",
    "request": {
      "body": {
        "$ref": "#/schemas/CustomerCareOnlineOrderStatusBody"
      },
      "params": {
        "$ref": "#/schemas/CustomerCareIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CustomerCareOnlineOrderData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/customer-care/contract/customer-care-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:customer.read|repair.create",
    "method": "POST",
    "operationId": "customerCare.operations.tickets.create",
    "owner": "customer-care",
    "path": "/workbench/customer-tickets",
    "request": {
      "body": {
        "$ref": "#/schemas/CustomerCareTicketCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CustomerCareTicketData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/customer-care/contract/customer-care-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:customer.read|repair.read|workflow.approve",
    "method": "GET",
    "operationId": "customerCare.operations.tickets.list",
    "owner": "customer-care",
    "path": "/workbench/customer-tickets",
    "request": {
      "query": {
        "$ref": "#/schemas/CustomerCareStatusQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CustomerCareTicketListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/customer-care/contract/customer-care-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:customer.read|repair.update|workflow.approve",
    "method": "PATCH",
    "operationId": "customerCare.operations.tickets.updateStatus",
    "owner": "customer-care",
    "path": "/workbench/customer-tickets/{id}/status",
    "request": {
      "body": {
        "$ref": "#/schemas/CustomerCareTicketStatusBody"
      },
      "params": {
        "$ref": "#/schemas/CustomerCareIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/CustomerCareTicketData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/customer-care/contract/customer-care-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|analytics.read",
    "method": "GET",
    "operationId": "inventory.operations.alerts.lowStock.list",
    "owner": "inventory",
    "path": "/workbench/inventory-alerts/low-stock",
    "request": {
      "query": {
        "$ref": "#/schemas/InventoryLowStockQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:transfer.update",
    "method": "POST",
    "operationId": "inventory.operations.allocations.act",
    "owner": "inventory",
    "path": "/workbench/inventory-allocations/{id}/action",
    "request": {
      "body": {
        "$ref": "#/schemas/InventoryAllocationActionBody"
      },
      "params": {
        "$ref": "#/schemas/InventoryIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryRecordData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:inventory.read",
    "method": "GET",
    "operationId": "inventory.operations.allocations.list",
    "owner": "inventory",
    "path": "/workbench/inventory-allocations",
    "request": {
      "query": {
        "$ref": "#/schemas/InventoryStatusQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.outbound.create|inventory.inbound.create|transfer.update|goods_receipt.count|goods_receipt.qc|goods_receipt.post",
    "method": "POST",
    "operationId": "inventory.operations.evidence.uploadImage",
    "owner": "inventory",
    "path": "/workbench/inventory-evidence/image",
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryEvidenceUploadData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:repair.create",
    "method": "POST",
    "operationId": "inventory.operations.faultyProducts.create",
    "owner": "inventory",
    "path": "/workbench/faulty-products",
    "request": {
      "body": {
        "$ref": "#/schemas/InventoryFaultyCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryRecordData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:workflow.approve",
    "method": "POST",
    "operationId": "inventory.operations.faultyProducts.escalate",
    "owner": "inventory",
    "path": "/workbench/faulty-products/escalations",
    "request": {
      "body": {
        "$ref": "#/schemas/InventoryFaultyEscalationBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryRecordData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:repair.read|workflow.approve",
    "method": "GET",
    "operationId": "inventory.operations.faultyProducts.list",
    "owner": "inventory",
    "path": "/workbench/faulty-products",
    "request": {
      "query": {
        "$ref": "#/schemas/InventoryStatusQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:repair.update|workflow.approve|after_sales.receive",
    "method": "PATCH",
    "operationId": "inventory.operations.faultyProducts.updateStatus",
    "owner": "inventory",
    "path": "/workbench/faulty-products/{id}/status",
    "request": {
      "body": {
        "$ref": "#/schemas/InventoryFaultyStatusBody"
      },
      "params": {
        "$ref": "#/schemas/InventoryIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryRecordData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.inbound.create|workflow.approve",
    "method": "GET",
    "operationId": "inventory.operations.importReceipts.list",
    "owner": "inventory",
    "path": "/workbench/import-receipts",
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryImportReceiptsData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:inventory.outbound.create",
    "method": "PATCH",
    "operationId": "inventory.operations.pickRequests.complete",
    "owner": "inventory",
    "path": "/workbench/warehouse-pick-requests/{type}/{id}/complete",
    "request": {
      "body": {
        "$ref": "#/schemas/InventoryPickCompleteBody"
      },
      "params": {
        "$ref": "#/schemas/InventoryPickParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryRecordData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|inventory.outbound.create",
    "method": "GET",
    "operationId": "inventory.operations.pickRequests.list",
    "owner": "inventory",
    "path": "/workbench/warehouse-pick-requests",
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:inventory.outbound.create",
    "method": "PATCH",
    "operationId": "inventory.operations.pickRequests.reject",
    "owner": "inventory",
    "path": "/workbench/warehouse-pick-requests/{type}/{id}/reject",
    "request": {
      "body": {
        "$ref": "#/schemas/InventoryPickRejectionBody"
      },
      "params": {
        "$ref": "#/schemas/InventoryPickParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryRecordData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|pos.sale.create",
    "method": "GET",
    "operationId": "inventory.operations.stock.list",
    "owner": "inventory",
    "path": "/workbench/inventory",
    "request": {
      "query": {
        "$ref": "#/schemas/InventoryStockQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|inventory.outbound.create|inventory.inbound.create",
    "method": "GET",
    "operationId": "inventory.operations.stockHistory.list",
    "owner": "inventory",
    "path": "/workbench/inventory-history",
    "request": {
      "query": {
        "$ref": "#/schemas/InventoryHistoryQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:stocktake.read|analytics.read|workflow.approve",
    "method": "GET",
    "operationId": "inventory.operations.stocktakingDiscrepancies.list",
    "owner": "inventory",
    "path": "/workbench/stocktaking-discrepancies",
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:stocktake.create|stocktake.update",
    "method": "POST",
    "operationId": "inventory.operations.stocktakingDiscrepancies.report",
    "owner": "inventory",
    "path": "/workbench/stocktakings/{id}/discrepancy-report",
    "request": {
      "body": {
        "$ref": "#/schemas/InventoryDiscrepancyReportBody"
      },
      "params": {
        "$ref": "#/schemas/InventoryIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryRecordData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:workflow.approve",
    "method": "PATCH",
    "operationId": "inventory.operations.stocktakingDiscrepancies.review",
    "owner": "inventory",
    "path": "/workbench/stocktakings/{id}/discrepancy-review",
    "request": {
      "body": {
        "$ref": "#/schemas/InventoryDiscrepancyReviewBody"
      },
      "params": {
        "$ref": "#/schemas/InventoryIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryRecordData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:stocktake.create",
    "method": "POST",
    "operationId": "inventory.operations.stocktakings.create",
    "owner": "inventory",
    "path": "/workbench/stocktakings",
    "request": {
      "body": {
        "$ref": "#/schemas/InventoryStocktakingCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryRecordData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:stocktake.read|workflow.approve",
    "method": "GET",
    "operationId": "inventory.operations.stocktakings.detail",
    "owner": "inventory",
    "path": "/workbench/stocktakings/{id}",
    "request": {
      "params": {
        "$ref": "#/schemas/InventoryIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryRecordData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:stocktake.read|workflow.approve",
    "method": "GET",
    "operationId": "inventory.operations.stocktakings.items.list",
    "owner": "inventory",
    "path": "/workbench/stocktakings/{id}/items",
    "request": {
      "params": {
        "$ref": "#/schemas/InventoryIdParams"
      },
      "query": {
        "$ref": "#/schemas/InventoryStocktakingItemsQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryStocktakingItemsData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:stocktake.create|stocktake.update",
    "method": "PATCH",
    "operationId": "inventory.operations.stocktakings.items.save",
    "owner": "inventory",
    "path": "/workbench/stocktakings/{id}/items",
    "request": {
      "body": {
        "$ref": "#/schemas/InventoryStocktakingItemsSaveBody"
      },
      "params": {
        "$ref": "#/schemas/InventoryIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryStocktakingItemsSaveData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:stocktake.read|workflow.approve",
    "method": "GET",
    "operationId": "inventory.operations.stocktakings.list",
    "owner": "inventory",
    "path": "/workbench/stocktakings",
    "request": {
      "query": {
        "$ref": "#/schemas/InventoryStatusQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:stocktake.create|stocktake.update",
    "method": "PATCH",
    "operationId": "inventory.operations.stocktakings.updateStatus",
    "owner": "inventory",
    "path": "/workbench/stocktakings/{id}/status",
    "request": {
      "body": {
        "$ref": "#/schemas/InventoryStocktakingStatusBody"
      },
      "params": {
        "$ref": "#/schemas/InventoryIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryRecordData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|stocktake.read",
    "method": "GET",
    "operationId": "inventory.operations.warehouses.list",
    "owner": "inventory",
    "path": "/workbench/warehouses",
    "response": {
      "data": {
        "$ref": "#/schemas/InventoryListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/inventory/contract/inventory-operations.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "public",
    "method": "GET",
    "operationId": "locations.storefront.branches.list",
    "owner": "locations",
    "path": "/client/branches",
    "request": {
      "query": {
        "$ref": "#/schemas/LocationsStorefrontBranchesListQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/LocationsStorefrontBranchesListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/locations/contract/locations-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "permission:notification.read",
    "method": "GET",
    "operationId": "notifications.storefront.list",
    "owner": "notifications",
    "path": "/client/notifications",
    "request": {
      "query": {
        "$ref": "#/schemas/NotificationsStorefrontListQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/NotificationsStorefrontListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/notifications/contract/notifications-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "permission:notification.update",
    "method": "PATCH",
    "operationId": "notifications.storefront.markAllRead",
    "owner": "notifications",
    "path": "/client/notifications/read-all",
    "response": {
      "data": {
        "$ref": "#/schemas/NotificationsStorefrontMarkAllReadData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/notifications/contract/notifications-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "permission:notification.update",
    "method": "PATCH",
    "operationId": "notifications.storefront.markRead",
    "owner": "notifications",
    "path": "/client/notifications/{id}/read",
    "request": {
      "params": {
        "$ref": "#/schemas/NotificationsStorefrontIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/NotificationsStorefrontNotificationData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/notifications/contract/notifications-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "permission:notification.update",
    "method": "PATCH",
    "operationId": "notifications.storefront.update",
    "owner": "notifications",
    "path": "/client/notifications/{id}",
    "request": {
      "body": {
        "$ref": "#/schemas/NotificationsStorefrontStatusBody"
      },
      "params": {
        "$ref": "#/schemas/NotificationsStorefrontIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/NotificationsStorefrontNotificationData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/notifications/contract/notifications-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "POST",
    "operationId": "orders.storefront.create",
    "owner": "orders",
    "path": "/client/orders",
    "request": {
      "body": {
        "$ref": "#/schemas/OrdersStorefrontCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/OrdersStorefrontCreateData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/orders/contract/orders-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "GET",
    "operationId": "orders.storefront.getById",
    "owner": "orders",
    "path": "/client/orders/{id}",
    "request": {
      "params": {
        "$ref": "#/schemas/OrdersStorefrontIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/OrdersStorefrontDetailData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/orders/contract/orders-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "GET",
    "operationId": "orders.storefront.list",
    "owner": "orders",
    "path": "/client/orders",
    "request": {
      "query": {
        "$ref": "#/schemas/OrdersStorefrontListQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/OrdersStorefrontListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/orders/contract/orders-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "GET",
    "operationId": "orders.storefront.listMine",
    "owner": "orders",
    "path": "/client/orders/me",
    "request": {
      "query": {
        "$ref": "#/schemas/OrdersStorefrontListQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/OrdersStorefrontListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/orders/contract/orders-storefront.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:audit_log.read|workflow.approve",
    "method": "POST",
    "operationId": "payment.operations.reconcile",
    "owner": "payment",
    "path": "/payment/reconcile",
    "request": {
      "body": {
        "$ref": "#/schemas/PaymentReconciliationBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PaymentReconciliationData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/payment/contract/payment.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:audit_log.read|workflow.approve",
    "method": "GET",
    "operationId": "payment.operations.reconciliationRuns.list",
    "owner": "payment",
    "path": "/payment/reconciliation-runs",
    "request": {
      "query": {
        "$ref": "#/schemas/PaymentReconciliationRunsQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PaymentReconciliationRunsData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/payment/contract/payment.contract.js"
  },
  {
    "audience": "provider",
    "auth": "public",
    "method": "GET",
    "operationId": "payment.provider.vnpay.ipn",
    "owner": "payment",
    "path": "/payment/vnpay/ipn",
    "request": {
      "query": {
        "$ref": "#/schemas/PaymentVnpayCallbackQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PaymentVnpayIpnResponse"
      },
      "envelope": "raw",
      "status": 200
    },
    "source": "src/modules/payment/contract/payment.contract.js"
  },
  {
    "audience": "provider",
    "auth": "public",
    "method": "POST",
    "operationId": "payment.provider.zalopay.callback",
    "owner": "payment",
    "path": "/payment/zalopay/callback",
    "request": {
      "body": {
        "$ref": "#/schemas/PaymentZaloPayCallbackBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PaymentZaloPayCallbackResponse"
      },
      "envelope": "raw",
      "status": 200
    },
    "source": "src/modules/payment/contract/payment.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "GET",
    "operationId": "payment.storefront.checkout.attempts.get",
    "owner": "payment",
    "path": "/payment/checkout/attempts/{id}",
    "request": {
      "params": {
        "$ref": "#/schemas/PaymentCheckoutAttemptParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PaymentCheckoutAttemptData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/payment/contract/payment.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "POST",
    "operationId": "payment.storefront.checkout.vnpay.create",
    "owner": "payment",
    "path": "/payment/checkout/vnpay/create",
    "request": {
      "body": {
        "$ref": "#/schemas/PaymentCheckoutCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PaymentVnpayCreateData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/payment/contract/payment.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "POST",
    "operationId": "payment.storefront.checkout.zalopay.create",
    "owner": "payment",
    "path": "/payment/checkout/zalopay/create",
    "request": {
      "body": {
        "$ref": "#/schemas/PaymentCheckoutCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PaymentZaloPayCreateData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/payment/contract/payment.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "authenticated",
    "method": "POST",
    "operationId": "payment.storefront.vnpay.create",
    "owner": "payment",
    "path": "/payment/vnpay/create",
    "request": {
      "body": {
        "$ref": "#/schemas/PaymentCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PaymentVnpayCreateData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/payment/contract/payment.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "public",
    "method": "GET",
    "operationId": "payment.storefront.vnpay.return",
    "owner": "payment",
    "path": "/payment/vnpay/return",
    "request": {
      "query": {
        "$ref": "#/schemas/PaymentVnpayCallbackQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PaymentVnpayReturnData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/payment/contract/payment.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "authenticated",
    "method": "POST",
    "operationId": "payment.storefront.zalopay.create",
    "owner": "payment",
    "path": "/payment/zalopay/create",
    "request": {
      "body": {
        "$ref": "#/schemas/PaymentCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PaymentZaloPayCreateData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/payment/contract/payment.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:pos.sale.create|pos.sale.read",
    "method": "POST",
    "operationId": "pos.operations.orders.cancel",
    "owner": "pos",
    "path": "/workbench/pos-orders/{id}/cancel",
    "request": {
      "body": {
        "$ref": "#/schemas/PosOrderCancelBody"
      },
      "params": {
        "$ref": "#/schemas/PosIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PosOrderData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/pos/contract/pos-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:pos.sale.read|pos.sale.create|analytics.read",
    "method": "GET",
    "operationId": "pos.operations.orders.invoice.export",
    "owner": "pos",
    "path": "/workbench/pos-orders/{id}/invoice-export",
    "request": {
      "params": {
        "$ref": "#/schemas/PosIdParams"
      },
      "query": {
        "$ref": "#/schemas/PosInvoiceExportQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PosInvoiceExportData"
      },
      "envelope": "raw",
      "status": 200
    },
    "source": "src/modules/pos/contract/pos-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:pos.sale.read|pos.sale.create|analytics.read",
    "method": "GET",
    "operationId": "pos.operations.orders.invoice.get",
    "owner": "pos",
    "path": "/workbench/pos-orders/{id}/invoice",
    "request": {
      "params": {
        "$ref": "#/schemas/PosIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PosInvoiceData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/pos/contract/pos-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:pos.sale.read|pos.sale.create|analytics.read|user.read",
    "method": "GET",
    "operationId": "pos.operations.orders.list",
    "owner": "pos",
    "path": "/workbench/pos-orders",
    "request": {
      "query": {
        "$ref": "#/schemas/PosStatusQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PosOrderListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/pos/contract/pos-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:pos.sale.create|pos.sale.read",
    "method": "PATCH",
    "operationId": "pos.operations.orders.updateStatus",
    "owner": "pos",
    "path": "/workbench/pos-orders/{id}/status",
    "request": {
      "body": {
        "$ref": "#/schemas/PosOrderStatusBody"
      },
      "params": {
        "$ref": "#/schemas/PosIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PosOrderData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/pos/contract/pos-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:pos.sale.create",
    "method": "POST",
    "operationId": "pos.operations.sales.create",
    "owner": "pos",
    "path": "/workbench/pos-sales",
    "request": {
      "body": {
        "$ref": "#/schemas/PosSaleCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/PosOrderData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/pos/contract/pos-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:procurement.read|workflow.approve|analytics.read",
    "method": "GET",
    "operationId": "procurement.operations.approvalHistory.list",
    "owner": "procurement",
    "path": "/workbench/approval-history/procurement",
    "request": {
      "query": {
        "$ref": "#/schemas/ProcurementApprovalHistoryQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ProcurementApprovalHistoryData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/procurement/contract/procurement-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.inbound.create|inventory.outbound.create|workflow.approve",
    "method": "POST",
    "operationId": "procurement.operations.requests.create",
    "owner": "procurement",
    "path": "/workbench/procurement-requests",
    "request": {
      "body": {
        "$ref": "#/schemas/ProcurementCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ProcurementRecordData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/procurement/contract/procurement-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:procurement.read|inventory.read|workflow.approve",
    "method": "GET",
    "operationId": "procurement.operations.requests.getById",
    "owner": "procurement",
    "path": "/workbench/procurement-requests/{id}",
    "request": {
      "params": {
        "$ref": "#/schemas/ProcurementIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ProcurementRecordData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/procurement/contract/procurement-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:workflow.approve",
    "method": "POST",
    "operationId": "procurement.operations.requests.internalTransfer.create",
    "owner": "procurement",
    "path": "/workbench/procurement-requests/{id}/internal-transfer",
    "request": {
      "body": {
        "$ref": "#/schemas/ProcurementInternalTransferBody"
      },
      "params": {
        "$ref": "#/schemas/ProcurementIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ProcurementInternalTransferData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/procurement/contract/procurement-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|inventory.inbound.create|workflow.approve",
    "method": "GET",
    "operationId": "procurement.operations.requests.list",
    "owner": "procurement",
    "path": "/workbench/procurement-requests",
    "request": {
      "query": {
        "$ref": "#/schemas/ProcurementStatusQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ProcurementListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/procurement/contract/procurement-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:workflow.approve",
    "method": "GET",
    "operationId": "procurement.operations.requests.sourceOptions.list",
    "owner": "procurement",
    "path": "/workbench/procurement-requests/{id}/source-options",
    "request": {
      "params": {
        "$ref": "#/schemas/ProcurementIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ProcurementSourcingOptionsData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/procurement/contract/procurement-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:workflow.approve|inventory.inbound.create",
    "method": "PATCH",
    "operationId": "procurement.operations.requests.updateStatus",
    "owner": "procurement",
    "path": "/workbench/procurement-requests/{id}/status",
    "request": {
      "body": {
        "$ref": "#/schemas/ProcurementStatusBody"
      },
      "params": {
        "$ref": "#/schemas/ProcurementIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ProcurementRecordData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/procurement/contract/procurement-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:partner.read|marketing.campaign.read|marketing.lead.read|contract.read|analytics.read",
    "method": "GET",
    "operationId": "reporting.operations.bodSummary.get",
    "owner": "reporting",
    "path": "/workbench/bod-summary",
    "response": {
      "data": {
        "$ref": "#/schemas/ReportingBodSummaryData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/reporting/contract/reporting-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:analytics.read|workflow.approve",
    "method": "GET",
    "operationId": "reporting.operations.branchPerformance.get",
    "owner": "reporting",
    "path": "/workbench/reports/branch-performance",
    "request": {
      "query": {
        "$ref": "#/schemas/ReportingBranchPerformanceQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ReportingBranchPerformanceData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/reporting/contract/reporting-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:workflow.approve|analytics.read",
    "method": "POST",
    "operationId": "reporting.operations.branchReports.send",
    "owner": "reporting",
    "path": "/workbench/branch-reports/send",
    "request": {
      "body": {
        "$ref": "#/schemas/ReportingBranchReportSendBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ReportingBranchReportData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/reporting/contract/reporting-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:repair.read|workflow.approve|analytics.read",
    "method": "GET",
    "operationId": "reporting.operations.faultyProductDecisionHistory.list",
    "owner": "reporting",
    "path": "/workbench/approval-history/faulty-products",
    "request": {
      "query": {
        "$ref": "#/schemas/ReportingApprovalHistoryQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ReportingFaultyDecisionHistoryData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/reporting/contract/reporting-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:repair.read|analytics.read|workflow.approve",
    "method": "GET",
    "operationId": "reporting.operations.faultyProducts.get",
    "owner": "reporting",
    "path": "/workbench/reports/faulty-products",
    "response": {
      "data": {
        "$ref": "#/schemas/ReportingFaultyProductAnalyticsData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/reporting/contract/reporting-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|analytics.read|workflow.approve",
    "method": "GET",
    "operationId": "reporting.operations.slowMovingInventory.get",
    "owner": "reporting",
    "path": "/workbench/reports/slow-moving-inventory",
    "request": {
      "query": {
        "$ref": "#/schemas/ReportingSlowMovingInventoryQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ReportingSlowMovingInventoryData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/reporting/contract/reporting-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:analytics.read|user.read|workflow.approve",
    "method": "GET",
    "operationId": "reporting.operations.staffSales.get",
    "owner": "reporting",
    "path": "/workbench/reports/staff-sales",
    "request": {
      "query": {
        "$ref": "#/schemas/ReportingStaffSalesQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/ReportingStaffSalesData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/reporting/contract/reporting-operations.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "POST",
    "operationId": "support.storefront.assistant.analyze",
    "owner": "support",
    "path": "/client/support-assistant/analyze",
    "request": {
      "body": {
        "$ref": "#/schemas/SupportStorefrontAssistantAnalyzeBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/SupportStorefrontAssistantAnalyzeData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/support/contract/support-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "POST",
    "operationId": "support.storefront.assistant.createTicket",
    "owner": "support",
    "path": "/client/support-assistant/tickets",
    "request": {
      "body": {
        "$ref": "#/schemas/SupportStorefrontAssistantTicketCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/SupportStorefrontAssistantTicketCreateData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/support/contract/support-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "GET",
    "operationId": "support.storefront.tickets.attachments.list",
    "owner": "support",
    "path": "/client/tickets/{id}/attachments",
    "request": {
      "params": {
        "$ref": "#/schemas/SupportStorefrontTicketIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/SupportStorefrontAttachmentListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/support/contract/support-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "POST",
    "operationId": "support.storefront.tickets.attachments.upload",
    "owner": "support",
    "path": "/client/tickets/{id}/attachments",
    "request": {
      "params": {
        "$ref": "#/schemas/SupportStorefrontTicketIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/SupportStorefrontAttachmentListData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/support/contract/support-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "POST",
    "operationId": "support.storefront.tickets.create",
    "owner": "support",
    "path": "/client/tickets",
    "request": {
      "body": {
        "$ref": "#/schemas/SupportStorefrontTicketCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/SupportStorefrontTicketCreateData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/support/contract/support-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "GET",
    "operationId": "support.storefront.tickets.getByReference",
    "owner": "support",
    "path": "/client/tickets/{reference}",
    "request": {
      "params": {
        "$ref": "#/schemas/SupportStorefrontTicketReferenceParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/SupportStorefrontTicketDetailData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/support/contract/support-storefront.contract.js"
  },
  {
    "audience": "storefront",
    "auth": "customer",
    "method": "GET",
    "operationId": "support.storefront.tickets.list",
    "owner": "support",
    "path": "/client/tickets",
    "request": {
      "query": {
        "$ref": "#/schemas/SupportStorefrontTicketListQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/SupportStorefrontTicketListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/support/contract/support-storefront.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.outbound.create|workflow.approve",
    "method": "POST",
    "operationId": "transfers.operations.create",
    "owner": "transfers",
    "path": "/workbench/transfers",
    "request": {
      "body": {
        "$ref": "#/schemas/TransfersCreateBody"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/TransfersDetailData"
      },
      "envelope": "success",
      "status": 201
    },
    "source": "src/modules/transfers/contract/transfers-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:workflow.approve",
    "method": "POST",
    "operationId": "transfers.operations.discrepancies.resolve",
    "owner": "transfers",
    "path": "/workbench/transfers/{id}/discrepancies/{discrepancyId}/resolve",
    "request": {
      "body": {
        "$ref": "#/schemas/TransfersDiscrepancyResolutionBody"
      },
      "params": {
        "$ref": "#/schemas/TransfersDiscrepancyParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/TransfersDiscrepancyData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/transfers/contract/transfers-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|transfer.read",
    "method": "GET",
    "operationId": "transfers.operations.getById",
    "owner": "transfers",
    "path": "/workbench/transfers/{id}",
    "request": {
      "params": {
        "$ref": "#/schemas/TransfersIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/TransfersDetailData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/transfers/contract/transfers-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:inventory.read",
    "method": "GET",
    "operationId": "transfers.operations.list",
    "owner": "transfers",
    "path": "/workbench/transfers",
    "request": {
      "query": {
        "$ref": "#/schemas/TransfersStatusFilterQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/TransfersListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/transfers/contract/transfers-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:workflow.approve",
    "method": "PATCH",
    "operationId": "transfers.operations.receiver.assign",
    "owner": "transfers",
    "path": "/workbench/transfers/{id}/assign-receiver",
    "request": {
      "body": {
        "$ref": "#/schemas/TransfersReceiverAssignmentBody"
      },
      "params": {
        "$ref": "#/schemas/TransfersIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/TransfersDetailData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/transfers/contract/transfers-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permission:workflow.approve",
    "method": "GET",
    "operationId": "transfers.operations.receiverOptions.list",
    "owner": "transfers",
    "path": "/workbench/transfers/{id}/receiver-options",
    "request": {
      "params": {
        "$ref": "#/schemas/TransfersIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/TransfersReceiverOptionsData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/transfers/contract/transfers-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:workflow.approve|transfer.update",
    "method": "PATCH",
    "operationId": "transfers.operations.updateStatus",
    "owner": "transfers",
    "path": "/workbench/transfers/{id}/status",
    "request": {
      "body": {
        "$ref": "#/schemas/TransfersStatusBody"
      },
      "params": {
        "$ref": "#/schemas/TransfersIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/TransfersDetailData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/transfers/contract/transfers-operations.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|pos.sale.create|repair.read|user.read|analytics.read|branch.read|customer.read",
    "method": "GET",
    "operationId": "workbenchCore.operations.branches.list",
    "owner": "workbench-core",
    "path": "/workbench/branches",
    "response": {
      "data": {
        "$ref": "#/schemas/WorkbenchCoreBranchListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/workbench-core/contract/workbench-core.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|pos.sale.create|repair.read|user.read|analytics.read|branch.read|customer.read",
    "method": "GET",
    "operationId": "workbenchCore.operations.notifications.list",
    "owner": "workbench-core",
    "path": "/workbench/notifications",
    "request": {
      "query": {
        "$ref": "#/schemas/WorkbenchCoreNotificationQuery"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/WorkbenchCoreNotificationListData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/workbench-core/contract/workbench-core.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|pos.sale.create|repair.read|user.read|analytics.read|branch.read|customer.read",
    "method": "PATCH",
    "operationId": "workbenchCore.operations.notifications.markAllRead",
    "owner": "workbench-core",
    "path": "/workbench/notifications/read-all",
    "response": {
      "data": {
        "$ref": "#/schemas/WorkbenchCoreNotificationMutationData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/workbench-core/contract/workbench-core.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|pos.sale.create|repair.read|user.read|analytics.read|branch.read|customer.read",
    "method": "PATCH",
    "operationId": "workbenchCore.operations.notifications.markRead",
    "owner": "workbench-core",
    "path": "/workbench/notifications/{id}/read",
    "request": {
      "params": {
        "$ref": "#/schemas/WorkbenchCoreIdParams"
      }
    },
    "response": {
      "data": {
        "$ref": "#/schemas/WorkbenchCoreNotificationData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/workbench-core/contract/workbench-core.contract.js"
  },
  {
    "audience": "operations",
    "auth": "permissions:inventory.read|analytics.read|pos.sale.create|repair.read|user.read|branch.read|customer.read",
    "method": "GET",
    "operationId": "workbenchCore.operations.overview.get",
    "owner": "workbench-core",
    "path": "/workbench/overview",
    "response": {
      "data": {
        "$ref": "#/schemas/WorkbenchCoreOverviewData"
      },
      "envelope": "success",
      "status": 200
    },
    "source": "src/modules/workbench-core/contract/workbench-core.contract.js"
  }
];

export const API_CONTRACT_SCHEMA_VERSION = 1;
export const API_CONTRACT_VERSION = "1.0.0";
export const API_CONTRACT_BASE_PATH = "/api";
export const API_CONTRACT_SOURCE_HASH = "sha256:3694f84213b0b6d4dda93301cce95cf466f54efc71d364f1b92be663f1235a3a";

export const API_OPERATIONS = deepFreeze(
  Object.fromEntries(
    operationList.map((operation) => [operation.operationId, operation]),
  ),
);

export function getApiOperation(operationId) {
  const operation = API_OPERATIONS[String(operationId || "")];
  if (!operation) {
    throw new TypeError(`Unknown API operation: ${operationId}`);
  }
  return operation;
}

export function buildApiOperationPath(operationId, pathParams = {}) {
  const operation = getApiOperation(operationId);
  return operation.path.replace(/\{([^}]+)\}/g, (_match, paramName) => {
    const value = pathParams[paramName];
    if (value === undefined || value === null || String(value) === "") {
      throw new TypeError(
        `Missing path parameter "${paramName}" for ${operation.operationId}`,
      );
    }
    return encodeURIComponent(String(value));
  });
}
