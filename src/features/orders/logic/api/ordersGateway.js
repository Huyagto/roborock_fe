import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { ORDERS_OPERATION_IDS } from "./ordersOperationIds";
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
  return apiResource.post(buildApiOperationPath(ORDERS_OPERATION_IDS.create), body, {
    requestSchema: onlineOrderRequestSchema,
  });
}

export function getOnlineOrder(id) {
  return apiResource.get(
    buildApiOperationPath(ORDERS_OPERATION_IDS.getById, { id }),
  );
}

export async function listOrders(params = {}) {
  const data = await apiResource.get(
    buildApiOperationPath(ORDERS_OPERATION_IDS.list),
    {
      query: { limit: 20, page: 1, ...params },
    },
  );
  const items = extractOrderItems(data);
  return { items, total: extractOrderTotal(data, items) };
}
