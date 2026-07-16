import "server-only";

import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { normalizeListResponse } from "@/shared/api/response";
import { serverApiRequest } from "@/features/customer/data/serverApiRequest";

export async function getServerBranches(params = {}, options = {}) {
  return normalizeListResponse(
    await serverApiRequest(API_ENDPOINTS.client.branches, { ...options, query: params }),
  );
}
