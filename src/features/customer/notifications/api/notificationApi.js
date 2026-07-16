import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export async function listNotifications(params = {}) {
  const data = await apiResource.get(API_ENDPOINTS.client.notifications, { query: params });
  if (!Array.isArray(data)) return data;
  return {
    items: data,
    pagination: { page: 1, limit: data.length, total: data.length, totalPages: 1 },
    unreadCount: data.filter((item) => !item.isRead).length,
  };
}

export function markNotificationRead(id) {
  return apiResource.patch(API_ENDPOINTS.client.notificationRead(id), {});
}

export function updateNotificationStatus(id, isRead) {
  return apiResource.patch(API_ENDPOINTS.client.notificationDetail(id), { isRead });
}

export function markAllNotificationsRead() {
  return apiResource.patch(API_ENDPOINTS.client.notificationsReadAll, {});
}
