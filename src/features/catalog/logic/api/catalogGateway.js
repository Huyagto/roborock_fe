import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { normalizeListResponse } from "@/shared/api/response";
import { CATALOG_OPERATION_IDS } from "./catalogOperationIds";

export async function listProducts(params = {}) {
  const { view = "catalog", ...restParams } = params || {};
  return normalizeListResponse(
    await apiResource.get(buildApiOperationPath(CATALOG_OPERATION_IDS.listProducts), {
      query: { limit: 100, view, ...restParams },
    }),
  );
}

export function getProduct(slug) {
  return apiResource.get(
    buildApiOperationPath(CATALOG_OPERATION_IDS.getProductBySlug, { slug }),
  );
}

export async function listCategories(params = {}) {
  return normalizeListResponse(
    await apiResource.get(buildApiOperationPath(CATALOG_OPERATION_IDS.listCategories), {
      query: { limit: 100, ...params },
    }),
  );
}
