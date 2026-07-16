import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";
import { onlineOrderRequestSchema } from "./orderSchemas";

function extractOrderItems(data) {
  const candidates = [
    data,
    data?.items,
    data?.orders,
    data?.data,
    data?.data?.items,
    data?.data?.orders,
    data?.result?.items,
    data?.result?.orders,
    data?.payload?.items,
    data?.payload?.orders,
  ];
  return candidates.find(Array.isArray) || [];
}

function extractOrderTotal(data, items) {
  if (Array.isArray(data)) return items.length;
  const candidates = [
    data?.total,
    data?.meta?.total,
    data?.pagination?.total,
    data?.data?.total,
    data?.data?.meta?.total,
    data?.result?.total,
    data?.payload?.total,
  ];
  const matched = candidates.find((value) => Number.isFinite(Number(value)));
  return matched != null ? Number(matched) : items.length;
}

export function createOnlineOrder(body) {
  return apiResource.post(API_ENDPOINTS.client.orders, body, { requestSchema: onlineOrderRequestSchema });
}

export function getOnlineOrder(id) {
  return apiResource.get(API_ENDPOINTS.client.orderDetail(id));
}

export async function listOrders(params = {}) {
  const data = await apiResource.get(API_ENDPOINTS.client.orders, {
    query: { limit: 20, page: 1, ...params },
  });
  const items = extractOrderItems(data);
  return { items, total: extractOrderTotal(data, items) };
}
