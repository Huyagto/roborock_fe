import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { normalizeListResponse } from "@/shared/api/response";
import { LOCATIONS_OPERATION_IDS } from "./locationsOperationIds";

export async function listBranches(params = {}) {
  return normalizeListResponse(
    await apiResource.get(buildApiOperationPath(LOCATIONS_OPERATION_IDS.listBranches), {
      query: params,
    }),
  );
}
