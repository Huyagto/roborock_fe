import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";
import { normalizeListResponse } from "@/shared/api/response";

export function getSection(sectionKey) {
  return apiResource.get(`${API_ENDPOINTS.client.pageSections}/${sectionKey}`, {
    cache: "no-store",
    disableCache: true,
  });
}

export async function listSections(params = {}) {
  return normalizeListResponse(
    await apiResource.get(API_ENDPOINTS.client.pageSections, {
      query: params,
      cache: "no-store",
      disableCache: true,
    }),
  );
}

export async function listBanners(params = {}) {
  return normalizeListResponse(await apiResource.get(API_ENDPOINTS.client.banners, { query: params }));
}

export async function listVideos(params = {}) {
  return normalizeListResponse(await apiResource.get(API_ENDPOINTS.client.videos, { query: params }));
}
