import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";
import { normalizeListResponse } from "@/shared/api/response";

export async function listBranches(params = {}) {
  return normalizeListResponse(await apiResource.get(API_ENDPOINTS.client.branches, { query: params }));
}
