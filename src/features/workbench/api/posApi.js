import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export const posApi = {
  listPosOrders: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.posOrders, { query: params }),
  createPosSale: (body) => apiResource.post(API_ENDPOINTS.workbench.posSales, body),
  updatePosOrderStatus: (id, body) => apiResource.patch(API_ENDPOINTS.workbench.posOrderStatus(id), body),
  cancelPosOrder: (id, body = {}) => apiResource.post(API_ENDPOINTS.workbench.posOrderCancel(id), body),
};
