import "server-only";

import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { normalizeListResponse } from "@/shared/api/response";
import { serverApiRequest } from "@/features/customer/data/serverApiRequest";

export async function getServerSection(sectionKey, options = {}) {
  try {
    return await serverApiRequest(`${API_ENDPOINTS.client.pageSections}/${sectionKey}`, options);
  } catch (error) {
    if (error?.status === 404 || error?.code === "PAGE_SECTION_NOT_FOUND") return null;
    throw error;
  }
}

export async function getServerSections(params = {}, options = {}) {
  return normalizeListResponse(
    await serverApiRequest(API_ENDPOINTS.client.pageSections, { ...options, query: params }),
  );
}

export async function getServerVideos(params = {}, options = {}) {
  return normalizeListResponse(
    await serverApiRequest(API_ENDPOINTS.client.videos, { ...options, query: params }),
  );
}
