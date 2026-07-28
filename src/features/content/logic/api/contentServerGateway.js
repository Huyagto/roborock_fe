import "server-only";

import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { normalizeListResponse } from "@/shared/api/response";
import { serverApiRequest } from "@/shared/api/serverRequest";
import { CONTENT_OPERATION_IDS } from "./contentOperationIds";

export async function getServerSection(sectionKey, options = {}) {
  try {
    return await serverApiRequest(
      buildApiOperationPath(CONTENT_OPERATION_IDS.getPageSectionByKey, {
        key: sectionKey,
      }),
      options,
    );
  } catch (error) {
    if (error?.status === 404 || error?.code === "PAGE_SECTION_NOT_FOUND") return null;
    throw error;
  }
}

export async function getServerSections(params = {}, options = {}) {
  return normalizeListResponse(
    await serverApiRequest(
      buildApiOperationPath(CONTENT_OPERATION_IDS.listPageSections),
      { ...options, query: params },
    ),
  );
}

export async function getServerVideos(params = {}, options = {}) {
  return normalizeListResponse(
    await serverApiRequest(buildApiOperationPath(CONTENT_OPERATION_IDS.listVideos), {
      ...options,
      query: params,
    }),
  );
}
