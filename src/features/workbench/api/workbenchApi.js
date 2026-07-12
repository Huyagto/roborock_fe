import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export const workbenchApi = {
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

  listShifts(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.shifts, { query: params });
  },

  openShift(body) {
    return apiResource.post(API_ENDPOINTS.workbench.openShift, body);
  },

  updateShift(id, body) {
    return apiResource.patch(API_ENDPOINTS.workbench.updateShift(id), body);
  },

  closeShift(id) {
    return apiResource.patch(API_ENDPOINTS.workbench.closeShift(id), {});
  },

  assignShiftStaff(id, body) {
    return apiResource.post(API_ENDPOINTS.workbench.shiftStaffs(id), body);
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

  listWarehousePickRequests() {
    return apiResource.get(API_ENDPOINTS.workbench.warehousePickRequests);
  },

  completeWarehousePickRequest(type, id) {
    return apiResource.patch(API_ENDPOINTS.workbench.completeWarehousePickRequest(type, id), {});
  },

  listImportReceipts(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.importReceipts, { query: params });
  },

  createImportReceipt(body) {
    return apiResource.post(API_ENDPOINTS.workbench.importReceipts, body);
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

  createProcurementRequest(body) {
    return apiResource.post(API_ENDPOINTS.workbench.procurementRequests, body);
  },

  updateProcurementRequestStatus(id, body) {
    return apiResource.patch(API_ENDPOINTS.workbench.procurementRequestStatus(id), body);
  },

  getBodSummary() {
    return apiResource.get(API_ENDPOINTS.workbench.bodSummary);
  },

  sendBranchReport(body) {
    return apiResource.post(API_ENDPOINTS.workbench.sendBranchReport, body);
  },
};

export default workbenchApi;
