function pick(source, fields) {
  return Object.fromEntries(fields.map((field) => [field, source[field]]));
}

const CORE_FIELDS = [
  "activeId", "loading", "initialLoading", "error", "overview", "inventory", "faultyProducts",
  "setFaultyProducts", "setMessage", "setError", "isBranchWorkbench", "can", "canCreatePosSale",
  "canUseSupervisorViews", "canUseOperationsViews", "canUseBodViews", "canUseServiceViews",
  "canUseTechViews", "canCreateOutbound", "branches", "currentWorkbenchBranchId", "transfers",
  "notifications", "procurementRequests",
];
const OPERATIONS_FIELDS = [
  "lowStockRows", "operationsSlowMovingRows", "operationsBranchRevenueRows", "operationsOrderStatusRows",
  "operationsBranchInventoryRows", "operationsTransferAvailabilityRows", "operationsProcurementRows", "operationsFaultyRows",
];
const INVENTORY_FIELDS = [
  "warehouses", "currentInventoryProducts", "transferSourceProductOptions", "transferSourceProductOptionMap",
  "procurementProductOptions", "procurementProductOptionMap", "pickRequests", "stocktakingForm",
  "setStocktakingForm", "stocktakings", "faultyForm", "setFaultyForm",
];
const SERVICE_FIELDS = [
  "posOrders", "posSaleHistoryRows", "selectedOrderId", "setSelectedOrderId", "selectedOrder", "orderSearch",
  "setOrderSearch", "filteredOnlineOrders", "selectedOnlineOrderId", "selectedOnlineOrder",
  "selectedOnlineOrderHistory", "onlineOrderSearch", "setOnlineOrderSearch", "onlineOrderStatusFilter",
  "setOnlineOrderStatusFilter", "serviceOrderForm", "setServiceOrderForm", "onlineOrders", "ticketForm",
  "setTicketForm", "loadCustomerHistory", "filteredServiceTickets", "ticketStatusFilter", "setTicketStatusFilter",
];
const ADMINISTRATION_FIELDS = [
  "roles", "auditLogs", "auditLogPagination", "setAuditLogPage", "bodSummary", "partners", "campaigns", "leads", "contracts",
];
const TECHNICAL_FIELDS = [
  "techWarrantyTickets", "setSelectedTechTicketId", "acceptTechTicket", "techFaultyRows", "preloadTechDiagnostic",
  "updateFaultyStatus", "selectedTechTicket", "techForm", "setTechForm", "saveTechDiagnostic", "escalateTechCase", "techHistoryRows",
];
const CUSTOMER_FIELDS = [
  "customerSearch", "setCustomerSearch", "filteredCustomers", "selectedCustomerId", "setSelectedCustomerId",
  "selectedCustomerHistory", "loadingCustomerHistory", "customers", "customerForm", "setCustomerForm", "returnWarrantyRows",
];
const POS_FIELDS = [
  "posInventoryRows", "filteredPosInventory", "unreadNotificationsCount", "posSearch", "setPosSearch", "setPosPage",
  "posCategory", "setPosCategory", "posCategories", "pagedPosInventory", "selectedProductId", "setSelectedProductId",
  "selectedProductRow", "posCart", "selectedCustomer", "promoInput", "setPromoInput", "promoCode", "setPromoCode",
  "appliedPromotion", "posSaleForm", "setPosSaleForm", "cashReceived", "myPosOrders", "lastInvoiceOrderId",
];
const PROCUREMENT_FIELDS = [
  "importForm", "importReceipts", "setImportForm", "suppliers", "procurementReceiveForm", "setProcurementReceiveForm",
  "approvedProcurementRows", "pendingStocktakingApprovals", "scopedUsers",
];
const PEOPLE_FIELDS = [
  "employeeEdit", "setEmployeeEdit", "userRoleOptions", "userCreateForm", "setUserCreateForm",
  "userBranchFilter", "setUserBranchFilter", "visibleUsers",
];
const REPORTING_FIELDS = [
  "branchReportNote", "setBranchReportNote", "supervisorOrderStatusRows", "supervisorEmployeeSalesRows",
  "supervisorTransferRows", "warehouseTransferHistoryRows",
];
const WAREHOUSE_FIELDS = [
  "opsFaultyEscalation", "setOpsFaultyEscalation", "transferForm", "setTransferForm", "transferDestinationWarehouses",
  "inventoryScopeLabel", "inventorySearch", "setInventorySearch", "setInventoryPage", "inventoryBranchId",
  "setInventoryBranchId", "setInventoryWarehouseId", "inventoryWarehouseId", "inventoryWarehouseOptions",
  "inventorySummaryRows", "pagedInventoryRows", "selectedInventoryId", "setSelectedInventoryId", "safeInventoryPage",
  "inventoryTotalPages", "selectedInventoryRow", "inventoryHistoryRows",
];
const ACTION_FIELDS = [
  "submitBranchReport", "submitTransfer", "addTransferItem", "removeTransferItem", "updateTransferItem",
  "submitProcurementRequest", "addImportItem", "removeImportItem", "updateImportItem", "completePickRequest",
  "submitStocktaking", "submitStocktakingReport", "approveStocktakingReport", "addStocktakingItem",
  "removeStocktakingItem", "updateStocktakingItem", "submitFaultyProduct", "printInvoice", "exportInvoice",
  "cancelPosOrder", "syncServiceOrderForm", "submitOnlineOrderUpdate", "updateOnlineOrderStatus", "createShippingOrder",
  "simulateShippingDelivered", "requestWarehouseForOnlineOrder", "submitCustomerTicket", "updateCustomerTicketStatusAction",
  "submitUserCreate", "startEmployeeEdit", "cancelEmployeeEdit", "toggleEmployeeBranch", "saveEmployeeEdit",
  "toggleEmployeeStatus", "startCustomerEdit", "startCustomerCreate", "submitCustomerForm", "markNotificationRead",
  "markAllNotificationsRead", "refreshNotifications", "addProductToCart", "requestWarehouseForPosProduct",
  "applyPromoCode", "updateCartQuantity", "updateCashReceived", "cashChange", "cashShortage", "posCartSubtotal",
  "promoDiscount", "posCartTotal", "submitPosSale", "confirmProcurementReceipt", "updateTransferStatus",
  "assignTransferReceiverAction", "updateProcurementStatusAction", "createProcurementInternalTransferAction",
  "submitOpsFaultyEscalation", "submitSupervisorProcurementRequest", "money", "formatCountBadge", "getCustomerLabel",
  "getCustomerContact", "getNotificationTitle", "getNotificationBody", "getTicketTypeLabel", "getTechClassificationLabel",
  "getTechRecommendationLabel", "getUserStatusLabel", "dateTime", "normalizeVietnameseText",
  "getOnlineOrderStatusLabel", "getPosOrderStatusLabel", "getWarehousePickRequestStatusLabel", "user",
  "pendingPosPickOrders", "safePosPage", "posTotalPages", "exportTransferSlip",
];

export function createWorkbenchRendererContract({ sources, overrides }) {
  const values = Object.assign({}, ...sources, overrides);

  return {
    core: { ...pick(values, CORE_FIELDS), setActiveId: values.handleActiveIdChange },
    operations: pick(values, OPERATIONS_FIELDS),
    inventory: pick(values, INVENTORY_FIELDS),
    service: { ...pick(values, SERVICE_FIELDS), selectedBranchOrder: values.selectedOrder },
    administration: pick(values, ADMINISTRATION_FIELDS),
    technical: pick(values, TECHNICAL_FIELDS),
    customers: pick(values, CUSTOMER_FIELDS),
    pos: pick(values, POS_FIELDS),
    procurement: pick(values, PROCUREMENT_FIELDS),
    people: pick(values, PEOPLE_FIELDS),
    reporting: pick(values, REPORTING_FIELDS),
    warehouse: { ...pick(values, WAREHOUSE_FIELDS), pageSize: values.WORKBENCH_TABLE_PAGE_SIZE },
    actions: { ...pick(values, ACTION_FIELDS), setActiveId: values.handleActiveIdChange },
  };
}
