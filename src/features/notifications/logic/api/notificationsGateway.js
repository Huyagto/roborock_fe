import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { NOTIFICATIONS_OPERATION_IDS } from "./notificationsOperationIds";

export async function listNotifications(params = {}) {
  const data = await apiResource.get(
    buildApiOperationPath(NOTIFICATIONS_OPERATION_IDS.list),
    { query: params },
  );
  if (!Array.isArray(data)) return data;
  return {
    items: data,
    pagination: { page: 1, limit: data.length, total: data.length, totalPages: 1 },
    unreadCount: data.filter((item) => !item.isRead).length,
  };
}

export function markNotificationRead(id) {
  return apiResource.patch(
    buildApiOperationPath(NOTIFICATIONS_OPERATION_IDS.markRead, { id }),
    {},
  );
}

export function updateNotificationStatus(id, isRead) {
  return apiResource.patch(
    buildApiOperationPath(NOTIFICATIONS_OPERATION_IDS.update, { id }),
    { isRead },
  );
}

export function markAllNotificationsRead() {
  return apiResource.patch(
    buildApiOperationPath(NOTIFICATIONS_OPERATION_IDS.markAllRead),
    {},
  );
}
