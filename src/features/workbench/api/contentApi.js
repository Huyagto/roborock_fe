import { ApiResource } from "@/shared/api/resource";
import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiRequest, getToken } from "@/shared/api/client";

const contentResources = {
  products: new ApiResource(API_ENDPOINTS.contentManagement.products),
  categories: new ApiResource(API_ENDPOINTS.contentManagement.categories),
  banners: new ApiResource(API_ENDPOINTS.contentManagement.banners),
  videos: new ApiResource(API_ENDPOINTS.contentManagement.videos),
  pageSections: new ApiResource(API_ENDPOINTS.contentManagement.pageSections),
};

function getResource(resource) {
  const apiResource = contentResources[resource];

  if (!apiResource) {
    throw new Error(`Unknown content resource: ${resource}`);
  }

  return apiResource;
}

export const contentApi = {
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

  createWithMedia(resource, body) {
    return getResource(resource).createWithMedia(body);
  },

  updateWithMedia(resource, id, body) {
    return getResource(resource).updateWithMedia(id, body);
  },

  getSection(sectionKey) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.pageSections}/${sectionKey}`, {
      token: getToken(),
    });
  },

  updateSection(sectionKey, body) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.pageSections}/${sectionKey}`, {
      method: "PUT",
      body,
      token: getToken(),
    });
  },

  listProductVariants(productId) {
    return apiRequest(API_ENDPOINTS.contentManagement.productVariants(productId), { token: getToken() });
  },

  createProductVariant(productId, body) {
    return apiRequest(API_ENDPOINTS.contentManagement.productVariants(productId), {
      method: "POST",
      body,
      token: getToken(),
    });
  },

  updateProductVariant(variantId, body) {
    return apiRequest(API_ENDPOINTS.contentManagement.productVariantDetail(variantId), {
      method: "PUT",
      body,
      token: getToken(),
    });
  },

  removeProductVariant(variantId) {
    return apiRequest(API_ENDPOINTS.contentManagement.productVariantDetail(variantId), {
      method: "DELETE",
      token: getToken(),
    });
  },

  restoreProduct(productId) {
    return apiRequest(API_ENDPOINTS.contentManagement.productRestore(productId), {
      method: "POST",
      token: getToken(),
    });
  },

  listProductImages(productId) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.products}/${productId}/images`, { token: getToken() });
  },

  createProductImage(productId, body) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.products}/${productId}/images`, {
      method: "POST",
      body,
      token: getToken(),
    });
  },

  updateProductImage(imageId, body) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.products}/images/${imageId}`, {
      method: "PUT",
      body,
      token: getToken(),
    });
  },

  setPrimaryProductImage(imageId) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.products}/images/${imageId}/primary`, {
      method: "POST",
      token: getToken(),
    });
  },

  removeProductImage(imageId) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.products}/images/${imageId}`, {
      method: "DELETE",
      token: getToken(),
    });
  },
};
