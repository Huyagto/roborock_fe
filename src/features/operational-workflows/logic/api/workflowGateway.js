import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";
import { uploadInventoryEvidenceImage } from "@/shared/api/inventoryEvidence";

function uploadImage(endpoint, file) {
  const body = new FormData();
  body.append("image", file);
  return apiResource.upload(endpoint, body);
}

export const workflowGateway = {
  uploadInventoryEvidenceImage,
  listStockShortages: (params = {}) => apiResource.get(API_ENDPOINTS.stockReplenishment.shortages, { query: params }),
  createStockShortage: (body) => apiResource.post(API_ENDPOINTS.stockReplenishment.shortages, body),
  updateStockShortage: (id, action, body = {}) => apiResource.post(API_ENDPOINTS.stockReplenishment.shortageAction(id, action), body),
  getStockSourceOptions: (id) => apiResource.get(API_ENDPOINTS.stockReplenishment.sourceOptions(id)),
  listPurchaseOrders: (params = {}) => apiResource.get(API_ENDPOINTS.purchaseOrders.list, { query: params }),
  getPurchaseOrder: (id) => apiResource.get(API_ENDPOINTS.purchaseOrders.detail(id)),
  updatePurchaseOrder: (id, action, body = {}) => apiResource.post(API_ENDPOINTS.purchaseOrders.action(id, action), body),
  receivePurchaseOrder: (id, body, idempotencyKey = crypto.randomUUID()) => apiResource.post(API_ENDPOINTS.purchaseOrders.receipts(id), body, { headers: { "Idempotency-Key": idempotencyKey } }),
  updatePurchaseOrderReceipt: (id, receiptId, action, body = {}) => apiResource.post(API_ENDPOINTS.purchaseOrders.receiptAction(id, receiptId, action), body),
  listReceiptReceiverOptions: (id, receiptId) => apiResource.get(API_ENDPOINTS.purchaseOrders.receiptReceiverOptions(id, receiptId)),
  assignReceiptReceiver: (id, receiptId, body) => apiResource.patch(API_ENDPOINTS.purchaseOrders.receiptAssignReceiver(id, receiptId), body),
  addPurchaseOrderReceiptEvidence: (id, receiptId, body) => apiResource.post(API_ENDPOINTS.purchaseOrders.receiptEvidence(id, receiptId), body),
  listAfterSalesCases: (params = {}) => apiResource.get(API_ENDPOINTS.afterSales.cases, { query: params }),
  lookupWalkInCustomer: (q) => apiResource.get(API_ENDPOINTS.afterSales.walkInCustomerLookup, { query: { q } }),
  listWalkInCustomerOrders: (customerId) => apiResource.get(API_ENDPOINTS.afterSales.walkInCustomerOrders(customerId)),
  listTechnicalCustomerDevices: (customerId) => apiResource.get(API_ENDPOINTS.afterSales.walkInCustomerDevices(customerId)),
  createWalkInRepair: (body) => apiResource.post(API_ENDPOINTS.afterSales.walkInCreate, body),
  getAfterSalesCase: (id) => apiResource.get(API_ENDPOINTS.afterSales.detail(id)),
  createAfterSalesCase: (body) => apiResource.post(API_ENDPOINTS.afterSales.cases, body),
  updateAfterSalesCase: (id, action, body = {}) => apiResource.post(API_ENDPOINTS.afterSales.action(id, action), body),
  addAfterSalesEvidence: (id, body) => apiResource.post(API_ENDPOINTS.afterSales.evidence(id), body),
  uploadAfterSalesEvidenceImage: (id, file) => uploadImage(API_ENDPOINTS.afterSales.evidenceImage(id), file),
  createAfterSalesReplacement: (id, body = {}) => apiResource.post(API_ENDPOINTS.afterSales.action(id, "create-replacement"), body),
  refundAfterSalesCase: (id, body, idempotencyKey) => apiResource.post(API_ENDPOINTS.afterSales.action(id, "refund"), body, { headers: { "Idempotency-Key": idempotencyKey } }),
  receiveWarrantyProduct: (id, body) => apiResource.post(API_ENDPOINTS.afterSales.warrantyReceive(id), body),
  startWarrantyInspection: (id) => apiResource.post(API_ENDPOINTS.afterSales.warrantyStartInspection(id), {}),
  submitWarrantyInspection: (id, body) => apiResource.post(API_ENDPOINTS.afterSales.warrantyInspection(id), body),
  approveWarrantyReplacement: (id, body) => apiResource.post(API_ENDPOINTS.afterSales.warrantyReplacementApproval(id), body),
  listWarrantyReplacementSerials: (id, warehouseId) => apiResource.get(API_ENDPOINTS.afterSales.warrantyReplacementSerials(id), { query: { warehouseId } }),
  issueWarrantyReplacement: (id, body) => apiResource.post(API_ENDPOINTS.afterSales.warrantyIssueReplacement(id), body),
  dispatchWarrantySupplier: (id, body) => apiResource.post(API_ENDPOINTS.afterSales.warrantyDispatchSupplier(id), body),
  listExternalRepairCases: (params = {}) => apiResource.get(API_ENDPOINTS.afterSales.cases, { query: { flow: "externalRepair", ...params } }),
  requestExternalRepair: (id, body) => apiResource.post(API_ENDPOINTS.afterSales.externalRepairRequest(id), body),
  decideExternalRepair: (id, stage, body) => apiResource.post(API_ENDPOINTS.afterSales.externalRepairDecision(id, stage), body),
  handoverExternalRepairToWarehouse: (id, body = {}) => apiResource.post(API_ENDPOINTS.afterSales.externalRepairTechnicalHandover(id), body),
  receiveExternalRepairAtWarehouse: (id, body = {}) => apiResource.post(API_ENDPOINTS.afterSales.externalRepairWarehouseReceive(id), body),
  sendExternalRepair: (id, body) => apiResource.post(API_ENDPOINTS.afterSales.externalRepairSend(id), body),
  returnExternalRepair: (id, body) => apiResource.post(API_ENDPOINTS.afterSales.externalRepairReturn(id), body),
  deliverExternalRepair: (id, body = {}) => apiResource.post(API_ENDPOINTS.afterSales.externalRepairDeliver(id), body),
  listSupplierReturns: (params = {}) => apiResource.get(API_ENDPOINTS.supplierReturns.list, { query: params }),
  getSupplierReturnCandidates: () => apiResource.get(API_ENDPOINTS.supplierReturns.candidates),
  getSupplierReturn: (id) => apiResource.get(API_ENDPOINTS.supplierReturns.detail(id)),
  createSupplierReturn: (body) => apiResource.post(API_ENDPOINTS.supplierReturns.list, body),
  updateSupplierReturn: (id, action, body = {}) => apiResource.post(API_ENDPOINTS.supplierReturns.action(id, action), body),
  addSupplierReturnEvidence: (id, body) => apiResource.post(API_ENDPOINTS.supplierReturns.evidence(id), body),
  uploadSupplierReturnEvidenceImage: (id, file) => uploadImage(API_ENDPOINTS.supplierReturns.evidenceImage(id), file),
};
