import { ApiResource } from "@/shared/api/ApiResource";
import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiRequest, getToken } from "@/shared/api/client";

const productManagerResources = {
  products: new ApiResource(API_ENDPOINTS.productManager.products),
  categories: new ApiResource(API_ENDPOINTS.productManager.categories),
  banners: new ApiResource(API_ENDPOINTS.productManager.banners),
  videos: new ApiResource(API_ENDPOINTS.productManager.videos),
};

function getResource(resource) {
  const apiResource = productManagerResources[resource];

  if (!apiResource) {
    throw new Error(`Unknown product manager resource: ${resource}`);
  }

  return apiResource;
}

export const productManagerApi = {
  hasToken() {
    return Boolean(getToken());
  },

  list(resource, params) {
    return getResource(resource).list(params);
  },

  get(resource, id) {
    return getResource(resource).get(id);
  },

  create(resource, body) {
    return getResource(resource).create(body);
  },

  update(resource, id, body) {
    return getResource(resource).update(id, body);
  },

  remove(resource, id) {
    return getResource(resource).remove(id);
  },

  getSection(key) {
    return apiRequest(`${API_ENDPOINTS.productManager.pageSections}/${key}`);
  },

  updateSection(key, body) {
    return apiRequest(`${API_ENDPOINTS.productManager.pageSections}/${key}`, {
      method: "PATCH",
      body,
    });
  },
};