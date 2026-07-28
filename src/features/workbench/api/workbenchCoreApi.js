import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";
import { normalizeListResponse } from "@/shared/api/response";

export const workbenchCoreApi = {
  getOverview: () => apiResource.get(API_ENDPOINTS.workbench.overview),
  listBranches: async () => normalizeListResponse(
    await apiResource.get(API_ENDPOINTS.workbench.branches),
  ),
  listWarehouses: () => apiResource.get(API_ENDPOINTS.workbench.warehouses),
  listNotifications: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.notifications, { query: params }),
  markNotificationRead: (id) => apiResource.patch(API_ENDPOINTS.workbench.notificationRead(id), {}),
  markAllNotificationsRead: () => apiResource.patch(API_ENDPOINTS.workbench.notificationsReadAll, {}),
};
