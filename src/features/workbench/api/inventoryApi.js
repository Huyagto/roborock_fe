import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export const inventoryApi = {
  listInventory: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.inventory, { query: params }),
  listInventoryHistory: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.inventoryHistory, { query: params }),
  listTransfers: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.transfers, { query: params }),
  getTransfer: (id) => apiResource.get(`${API_ENDPOINTS.workbench.transfers}/${id}`),
  createTransfer: (body) => apiResource.post(API_ENDPOINTS.workbench.transfers, body),
  updateTransferStatus: (id, body) => apiResource.patch(API_ENDPOINTS.workbench.transferStatus(id), body),
  listTransferReceiverOptions: (id) => apiResource.get(API_ENDPOINTS.workbench.transferReceiverOptions(id)),
  assignTransferReceiver: (id, body) => apiResource.patch(API_ENDPOINTS.workbench.transferAssignReceiver(id), body),
  resolveTransferDiscrepancy: (id, discrepancyId, body) => apiResource.post(API_ENDPOINTS.workbench.transferDiscrepancyResolve(id, discrepancyId), body),
  listInventoryAllocations: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.inventoryAllocations, { query: params }),
  actOnInventoryAllocation: (id, body) => apiResource.post(API_ENDPOINTS.workbench.inventoryAllocationAction(id), body),
  listStocktakings: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.stocktakings, { query: params }),
  createStocktaking: (body) => apiResource.post(API_ENDPOINTS.workbench.stocktakingCreate, body),
  updateStocktakingStatus: (id, body) => apiResource.patch(API_ENDPOINTS.workbench.stocktakingStatus(id), body),
  listFaultyProducts: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.faultyProducts, { query: params }),
  createFaultyProduct: (body) => apiResource.post(API_ENDPOINTS.workbench.faultyCreate, body),
  updateFaultyStatus: (id, body) => apiResource.patch(API_ENDPOINTS.workbench.faultyProductStatus(id), body),
  escalateFaultyProduct: (body) => apiResource.post(API_ENDPOINTS.workbench.faultyProductEscalations, body),
  listWarehousePickRequests: () => apiResource.get(API_ENDPOINTS.workbench.warehousePickRequests),
  completeWarehousePickRequest: (type, id) => apiResource.patch(API_ENDPOINTS.workbench.completeWarehousePickRequest(type, id), {}),
  rejectWarehousePickRequest: (type, id, body) => apiResource.patch(API_ENDPOINTS.workbench.rejectWarehousePickRequest(type, id), body),
  listImportReceipts: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.importReceipts, { query: params }),
};
