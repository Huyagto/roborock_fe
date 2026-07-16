import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export const procurementApi = {
  listProcurementRequests: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.procurementRequests, { query: params }),
  getProcurementRequest: (id) => apiResource.get(`${API_ENDPOINTS.workbench.procurementRequests}/${id}`),
  createProcurementRequest: (body) => apiResource.post(API_ENDPOINTS.workbench.procurementRequests, body),
  updateProcurementRequestStatus: (id, body) => apiResource.patch(API_ENDPOINTS.workbench.procurementRequestStatus(id), body),
  getProcurementRequestSourceOptions: (id) => apiResource.get(API_ENDPOINTS.workbench.procurementRequestSourceOptions(id)),
  createProcurementInternalTransfer: (id, body) => apiResource.post(API_ENDPOINTS.workbench.procurementRequestInternalTransfer(id), body),
  sendBranchReport: (body) => apiResource.post(API_ENDPOINTS.workbench.sendBranchReport, body),
};
