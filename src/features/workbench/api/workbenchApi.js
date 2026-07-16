import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export const workbenchApi = {
  reconcilePayments(body = { limit: 50 }) {
    return apiResource.post(API_ENDPOINTS.payment.reconcile, body);
  },
  listPaymentReconciliationRuns(params = {}) {
    return apiResource.get(API_ENDPOINTS.payment.reconciliationRuns, { query: params });
  },
  getOverview() {
    return apiResource.get(API_ENDPOINTS.workbench.overview);
  },

  listBranches() {
    return apiResource.get(API_ENDPOINTS.workbench.branches);
  },

  listNotifications(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.notifications, { query: params });
  },

  markNotificationRead(id) {
    return apiResource.patch(API_ENDPOINTS.workbench.notificationRead(id), {});
  },

  markAllNotificationsRead() {
    return apiResource.patch(API_ENDPOINTS.workbench.notificationsReadAll, {});
  },

  listWarehouses() {
    return apiResource.get(API_ENDPOINTS.workbench.warehouses);
  },

  listInventory(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.inventory, { query: params });
  },

  listInventoryHistory(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.inventoryHistory, { query: params });
  },

  listTransfers(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.transfers, { query: params });
  },

  getTransfer(id) {
    return apiResource.get(`${API_ENDPOINTS.workbench.transfers}/${id}`);
  },

  createTransfer(body) {
    return apiResource.post(API_ENDPOINTS.workbench.transfers, body);
  },

  listStocktakings(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.stocktakings, { query: params });
  },

  listFaultyProducts(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.faultyProducts, { query: params });
  },

  updateFaultyStatus(id, body) {
    return apiResource.patch(API_ENDPOINTS.workbench.faultyProductStatus(id), body);
  },

  escalateFaultyProduct(body) {
    return apiResource.post(API_ENDPOINTS.workbench.faultyProductEscalations, body);
  },

  listPosOrders(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.posOrders, { query: params });
  },

  createPosSale(body) {
    return apiResource.post(API_ENDPOINTS.workbench.posSales, body);
  },

  updatePosOrderStatus(id, body) {
    return apiResource.patch(API_ENDPOINTS.workbench.posOrderStatus(id), body);
  },

  cancelPosOrder(id, body = {}) {
    return apiResource.post(API_ENDPOINTS.workbench.posOrderCancel(id), body);
  },

  listWarehousePickRequests() {
    return apiResource.get(API_ENDPOINTS.workbench.warehousePickRequests);
  },

  completeWarehousePickRequest(type, id) {
    return apiResource.patch(API_ENDPOINTS.workbench.completeWarehousePickRequest(type, id), {});
  },

  listImportReceipts(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.importReceipts, { query: params });
  },

  createStocktaking(body) {
    return apiResource.post(API_ENDPOINTS.workbench.stocktakingCreate, body);
  },

  updateStocktakingStatus(id, body) {
    return apiResource.patch(API_ENDPOINTS.workbench.stocktakingStatus(id), body);
  },

  createFaultyProduct(body) {
    return apiResource.post(API_ENDPOINTS.workbench.faultyCreate, body);
  },

  updateTransferStatus(id, body) {
    return apiResource.patch(API_ENDPOINTS.workbench.transferStatus(id), body);
  },

  listTransferReceiverOptions(id) {
    return apiResource.get(API_ENDPOINTS.workbench.transferReceiverOptions(id));
  },

  assignTransferReceiver(id, body) {
    return apiResource.patch(API_ENDPOINTS.workbench.transferAssignReceiver(id), body);
  },

  resolveTransferDiscrepancy(id, discrepancyId, body) {
    return apiResource.post(API_ENDPOINTS.workbench.transferDiscrepancyResolve(id, discrepancyId), body);
  },

  listInventoryAllocations(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.inventoryAllocations, { query: params });
  },

  actOnInventoryAllocation(id, body) {
    return apiResource.post(API_ENDPOINTS.workbench.inventoryAllocationAction(id), body);
  },

  listOnlineOrders(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.onlineOrders, { query: params });
  },

  updateOnlineOrderStatus(id, body) {
    return apiResource.patch(API_ENDPOINTS.workbench.onlineOrderStatus(id), body);
  },

  updateOnlineOrderDetails(id, body) {
    return apiResource.patch(API_ENDPOINTS.workbench.onlineOrderDetails(id), body);
  },

  createShippingOrder(id) {
    return apiResource.post(API_ENDPOINTS.shipping.createOrder(id), {});
  },

  sendMockShippingWebhook(body) {
    return apiResource.post(API_ENDPOINTS.shipping.mockWebhook, body);
  },

  listCustomers(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.customers, { query: params });
  },

  createCustomer(body) {
    return apiResource.post(API_ENDPOINTS.workbench.customers, body);
  },

  updateCustomer(id, body) {
    return apiResource.patch(`${API_ENDPOINTS.workbench.customers}/${id}`, body);
  },

  getCustomerHistory(id) {
    return apiResource.get(API_ENDPOINTS.workbench.customerHistory(id));
  },

  listCustomerTickets(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.customerTickets, { query: params });
  },

  createCustomerTicket(body) {
    return apiResource.post(API_ENDPOINTS.workbench.customerTickets, body);
  },

  updateCustomerTicketStatus(id, body) {
    return apiResource.patch(API_ENDPOINTS.workbench.customerTicketStatus(id), body);
  },

  listProcurementRequests(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.procurementRequests, { query: params });
  },

  getProcurementRequest(id) {
    return apiResource.get(`${API_ENDPOINTS.workbench.procurementRequests}/${id}`);
  },

  createProcurementRequest(body) {
    return apiResource.post(API_ENDPOINTS.workbench.procurementRequests, body);
  },

  updateProcurementRequestStatus(id, body) {
    return apiResource.patch(API_ENDPOINTS.workbench.procurementRequestStatus(id), body);
  },
  getProcurementRequestSourceOptions(id) {
    return apiResource.get(API_ENDPOINTS.workbench.procurementRequestSourceOptions(id));
  },
  createProcurementInternalTransfer(id, body) {
    return apiResource.post(API_ENDPOINTS.workbench.procurementRequestInternalTransfer(id), body);
  },

  sendBranchReport(body) {
    return apiResource.post(API_ENDPOINTS.workbench.sendBranchReport, body);
  },
  listStockShortages(params = {}) { return apiResource.get(API_ENDPOINTS.stockReplenishment.shortages, { query: params }); },
  createStockShortage(body) { return apiResource.post(API_ENDPOINTS.stockReplenishment.shortages, body); },
  updateStockShortage(id, action, body = {}) { return apiResource.post(API_ENDPOINTS.stockReplenishment.shortageAction(id, action), body); },
  getStockSourceOptions(id) { return apiResource.get(API_ENDPOINTS.stockReplenishment.sourceOptions(id)); },
  listPurchaseOrders(params = {}) { return apiResource.get(API_ENDPOINTS.purchaseOrders.list, { query: params }); },
  getPurchaseOrder(id) { return apiResource.get(API_ENDPOINTS.purchaseOrders.detail(id)); },
  updatePurchaseOrder(id, action, body = {}) { return apiResource.post(API_ENDPOINTS.purchaseOrders.action(id, action), body); },
  receivePurchaseOrder(id, body, idempotencyKey = crypto.randomUUID()) { return apiResource.post(API_ENDPOINTS.purchaseOrders.receipts(id), body, { headers: { "Idempotency-Key": idempotencyKey } }); },
  updatePurchaseOrderReceipt(id, receiptId, action, body = {}) { return apiResource.post(API_ENDPOINTS.purchaseOrders.receiptAction(id, receiptId, action), body); },
  listReceiptReceiverOptions(id, receiptId) { return apiResource.get(API_ENDPOINTS.purchaseOrders.receiptReceiverOptions(id, receiptId)); },
  assignReceiptReceiver(id, receiptId, body) { return apiResource.patch(API_ENDPOINTS.purchaseOrders.receiptAssignReceiver(id, receiptId), body); },
  addPurchaseOrderReceiptEvidence(id, receiptId, body) { return apiResource.post(API_ENDPOINTS.purchaseOrders.receiptEvidence(id, receiptId), body); },
  listAfterSalesCases(params = {}) { return apiResource.get(API_ENDPOINTS.afterSales.cases, { query: params }); },
  lookupWalkInCustomer(q) { return apiResource.get(API_ENDPOINTS.afterSales.walkInCustomerLookup, { query: { q } }); },
  listWalkInCustomerOrders(customerId) { return apiResource.get(API_ENDPOINTS.afterSales.walkInCustomerOrders(customerId)); },
  createWalkInRepair(body) { return apiResource.post(API_ENDPOINTS.afterSales.walkInCreate, body); },
  getAfterSalesCase(id) { return apiResource.get(API_ENDPOINTS.afterSales.detail(id)); },
  createAfterSalesCase(body) { return apiResource.post(API_ENDPOINTS.afterSales.cases, body); },
  updateAfterSalesCase(id, action, body = {}) { return apiResource.post(API_ENDPOINTS.afterSales.action(id, action), body); },
  addAfterSalesEvidence(id, body) { return apiResource.post(API_ENDPOINTS.afterSales.evidence(id), body); },
  uploadAfterSalesEvidenceImage(id, file) { const body = new FormData(); body.append("image", file); return apiResource.upload(API_ENDPOINTS.afterSales.evidenceImage(id), body); },
  createAfterSalesReplacement(id, body = {}) { return apiResource.post(API_ENDPOINTS.afterSales.action(id, "create-replacement"), body); },
  refundAfterSalesCase(id, body, idempotencyKey) { return apiResource.post(API_ENDPOINTS.afterSales.action(id, "refund"), body, { headers: { "Idempotency-Key": idempotencyKey } }); },
  receiveWarrantyProduct(id, body) { return apiResource.post(API_ENDPOINTS.afterSales.warrantyReceive(id), body); },
  startWarrantyInspection(id) { return apiResource.post(API_ENDPOINTS.afterSales.warrantyStartInspection(id), {}); },
  submitWarrantyInspection(id, body) { return apiResource.post(API_ENDPOINTS.afterSales.warrantyInspection(id), body); },
  approveWarrantyReplacement(id, body) { return apiResource.post(API_ENDPOINTS.afterSales.warrantyReplacementApproval(id), body); },
  issueWarrantyReplacement(id, body) { return apiResource.post(API_ENDPOINTS.afterSales.warrantyIssueReplacement(id), body); },
  dispatchWarrantySupplier(id, body) { return apiResource.post(API_ENDPOINTS.afterSales.warrantyDispatchSupplier(id), body); },
  listExternalRepairCases() { return apiResource.get(API_ENDPOINTS.afterSales.cases, { query: { flow: "externalRepair" } }); },
  requestExternalRepair(id, body) { return apiResource.post(API_ENDPOINTS.afterSales.externalRepairRequest(id), body); },
  decideExternalRepair(id, stage, body) { return apiResource.post(API_ENDPOINTS.afterSales.externalRepairDecision(id, stage), body); },
  handoverExternalRepairToWarehouse(id, body = {}) { return apiResource.post(API_ENDPOINTS.afterSales.externalRepairTechnicalHandover(id), body); },
  receiveExternalRepairAtWarehouse(id, body = {}) { return apiResource.post(API_ENDPOINTS.afterSales.externalRepairWarehouseReceive(id), body); },
  sendExternalRepair(id, body) { return apiResource.post(API_ENDPOINTS.afterSales.externalRepairSend(id), body); },
  returnExternalRepair(id, body) { return apiResource.post(API_ENDPOINTS.afterSales.externalRepairReturn(id), body); },
  deliverExternalRepair(id, body = {}) { return apiResource.post(API_ENDPOINTS.afterSales.externalRepairDeliver(id), body); },
  listSupplierReturns(params = {}) { return apiResource.get(API_ENDPOINTS.supplierReturns.list, { query: params }); },
  getSupplierReturnCandidates() { return apiResource.get(API_ENDPOINTS.supplierReturns.candidates); },
  getSupplierReturn(id) { return apiResource.get(API_ENDPOINTS.supplierReturns.detail(id)); },
  createSupplierReturn(body) { return apiResource.post(API_ENDPOINTS.supplierReturns.list, body); },
  updateSupplierReturn(id, action, body = {}) { return apiResource.post(API_ENDPOINTS.supplierReturns.action(id, action), body); },
  addSupplierReturnEvidence(id, body) { return apiResource.post(API_ENDPOINTS.supplierReturns.evidence(id), body); },
  uploadSupplierReturnEvidenceImage(id, file) { const body = new FormData(); body.append("image", file); return apiResource.upload(API_ENDPOINTS.supplierReturns.evidenceImage(id), body); },
};

export default workbenchApi;
