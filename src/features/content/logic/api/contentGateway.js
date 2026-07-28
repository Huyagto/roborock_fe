import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { normalizeListResponse } from "@/shared/api/response";
import { CONTENT_OPERATION_IDS } from "./contentOperationIds";

export function getSection(sectionKey) {
  return apiResource.get(
    buildApiOperationPath(CONTENT_OPERATION_IDS.getPageSectionByKey, {
      key: sectionKey,
    }),
    {
      cache: "no-store",
      disableCache: true,
    },
  );
}

export async function listSections(params = {}) {
  return normalizeListResponse(
    await apiResource.get(buildApiOperationPath(CONTENT_OPERATION_IDS.listPageSections), {
      query: params,
      cache: "no-store",
      disableCache: true,
    }),
  );
}

export async function listBanners(params = {}) {
  return normalizeListResponse(
    await apiResource.get(buildApiOperationPath(CONTENT_OPERATION_IDS.listBanners), {
      query: params,
    }),
  );
}

export async function listVideos(params = {}) {
  return normalizeListResponse(
    await apiResource.get(buildApiOperationPath(CONTENT_OPERATION_IDS.listVideos), {
      query: params,
    }),
  );
}
