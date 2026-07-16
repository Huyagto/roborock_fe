import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";
import { normalizeListResponse } from "@/shared/api/response";

export async function listProducts(params = {}) {
  const { view = "catalog", ...restParams } = params || {};
  return normalizeListResponse(
    await apiResource.get(API_ENDPOINTS.client.products, {
      query: { limit: 100, view, ...restParams },
    }),
  );
}

export function getProduct(slug) {
  return apiResource.get(API_ENDPOINTS.client.productDetail(slug));
}

export async function listCategories(params = {}) {
  return normalizeListResponse(
    await apiResource.get(API_ENDPOINTS.client.categories, {
      query: { limit: 100, ...params },
    }),
  );
}
