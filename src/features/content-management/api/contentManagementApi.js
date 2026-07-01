import { ApiResource } from "@/shared/api/resource";
import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiRequest, getToken } from "@/shared/api/client";

const contentManagementResources = {
  products: new ApiResource(API_ENDPOINTS.contentManagement.products),
  categories: new ApiResource(API_ENDPOINTS.contentManagement.categories),
  banners: new ApiResource(API_ENDPOINTS.contentManagement.banners),
  videos: new ApiResource(API_ENDPOINTS.contentManagement.videos),
  pageSections: new ApiResource(API_ENDPOINTS.contentManagement.pageSections),
};

function getResource(resource) {
  const apiResource = contentManagementResources[resource];

  if (!apiResource) {
    throw new Error(`Unknown content management resource: ${resource}`);
  }

  return apiResource;
}

export const contentManagementApi = {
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

  createWithMedia(resource, formData) {
    return apiRequest(API_ENDPOINTS.contentManagement[resource], {
      method: "POST",
      body: formData,
    });
  },

  updateWithMedia(resource, id, formData) {
    return apiRequest(`${API_ENDPOINTS.contentManagement[resource]}/${id}`, {
      method: "PATCH",
      body: formData,
    });
  },

  listProductImages(productId) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.products}/${productId}/images`);
  },

  createProductImage(productId, formData) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.products}/${productId}/images`, {
      method: "POST",
      body: formData,
    });
  },

  updateProductImage(imageId, body) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.products.replace("/products", "/product-images")}/${imageId}`, {
      method: "PATCH",
      body,
    });
  },

  removeProductImage(imageId) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.products.replace("/products", "/product-images")}/${imageId}`, {
      method: "DELETE",
    });
  },

  setPrimaryProductImage(imageId) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.products.replace("/products", "/product-images")}/${imageId}/set-primary`, {
      method: "PATCH",
    });
  },

  restoreProduct(id) {
    return apiRequest(API_ENDPOINTS.contentManagement.productRestore(id), {
      method: "PATCH",
    });
  },

  listProductVariants(productId) {
    return apiRequest(API_ENDPOINTS.contentManagement.productVariants(productId));
  },

  createProductVariant(productId, body) {
    return apiRequest(API_ENDPOINTS.contentManagement.productVariants(productId), {
      method: "POST",
      body,
    });
  },

  updateProductVariant(variantId, body) {
    return apiRequest(API_ENDPOINTS.contentManagement.productVariantDetail(variantId), {
      method: "PATCH",
      body,
    });
  },

  removeProductVariant(variantId) {
    return apiRequest(API_ENDPOINTS.contentManagement.productVariantDetail(variantId), {
      method: "DELETE",
    });
  },

  getSection(key) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.pageSections}/${key}`);
  },

  updateSection(key, body) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.pageSections}/${key}`, {
      method: "PATCH",
      body,
    });
  },
};
