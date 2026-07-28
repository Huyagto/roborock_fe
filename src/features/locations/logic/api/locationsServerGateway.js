import "server-only";

import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { normalizeListResponse } from "@/shared/api/response";
import { serverApiRequest } from "@/shared/api/serverRequest";
import { LOCATIONS_OPERATION_IDS } from "./locationsOperationIds";

export async function getServerBranches(params = {}, options = {}) {
  return normalizeListResponse(
    await serverApiRequest(buildApiOperationPath(LOCATIONS_OPERATION_IDS.listBranches), {
      ...options,
      query: params,
    }),
  );
}
