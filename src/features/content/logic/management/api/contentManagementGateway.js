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

export const contentManagementGateway = {
  hasToken() {
    return Boolean(getToken());
  },

  list(resource, params) {
    return getResource(resource).list(params);
  },

  async listProducts(params = {}) {
    try {
      return await getResource("products").list(params);
    } catch (error) {
      const shouldRetryWithoutIncludeDeleted = Object.prototype.hasOwnProperty.call(params, "includeDeleted")
        && String(error?.message || "").toLowerCase().includes("validation");

      if (!shouldRetryWithoutIncludeDeleted) {
        throw error;
      }

      const { includeDeleted: _includeDeleted, ...fallbackParams } = params;
      return getResource("products").list(fallbackParams);
    }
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
    return apiRequest(getResource(resource).basePath, {
      method: "POST",
      body,
    });
  },

  updateWithMedia(resource, id, body) {
    return apiRequest(`${getResource(resource).basePath}/${id}`, {
      method: "PATCH",
      body,
    });
  },

  getSection(sectionKey) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.pageSections}/${sectionKey}`);
  },

  updateSection(sectionKey, body) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.pageSections}/${sectionKey}`, {
      method: "PATCH",
      body,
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

  restoreProduct(productId) {
    return apiRequest(API_ENDPOINTS.contentManagement.productRestore(productId), {
      method: "PATCH",
    });
  },

  listProductImages(productId) {
    return apiRequest(`${API_ENDPOINTS.contentManagement.products}/${productId}/images`);
  },

  createProductImage(productId, { file, alt, sortOrder, isPrimary } = {}) {
    const body = new FormData();
    if (file) body.append("image", file);
    if (alt) body.append("alt", alt);
    if (sortOrder !== undefined) body.append("sortOrder", String(sortOrder));
    if (isPrimary !== undefined) body.append("isPrimary", String(Boolean(isPrimary)));
    return apiRequest(`${API_ENDPOINTS.contentManagement.products}/${productId}/images`, {
      method: "POST",
      body,
    });
  },

  updateProductImage(imageId, body) {
    return apiRequest(API_ENDPOINTS.contentManagement.productImageDetail(imageId), {
      method: "PATCH",
      body,
    });
  },

  setPrimaryProductImage(imageId) {
    return apiRequest(API_ENDPOINTS.contentManagement.productImageSetPrimary(imageId), {
      method: "PATCH",
    });
  },

  removeProductImage(imageId) {
    return apiRequest(API_ENDPOINTS.contentManagement.productImageDetail(imageId), {
      method: "DELETE",
    });
  },
};
