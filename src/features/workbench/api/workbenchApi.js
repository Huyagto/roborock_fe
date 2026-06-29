import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export const workbenchApi = {
  getOverview() {
    return apiResource.get(API_ENDPOINTS.workbench.overview);
  },

  listBranches() {
    return apiResource.get(API_ENDPOINTS.workbench.branches);
  },

  listWarehouses() {
    return apiResource.get(API_ENDPOINTS.workbench.warehouses);
  },

  listInventory(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.inventory, { query: params });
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

  listShifts(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.shifts, { query: params });
  },

  openShift(body) {
    return apiResource.post(API_ENDPOINTS.workbench.openShift, body);
  },

  closeShift(id) {
    return apiResource.patch(API_ENDPOINTS.workbench.closeShift(id), {});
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

  listCustomers(params = {}) {
    return apiResource.get(API_ENDPOINTS.workbench.customers, { query: params });
  },

  getBdoSummary() {
    return apiResource.get(API_ENDPOINTS.workbench.bdoSummary);
  },
};

export default workbenchApi;
