import { apiRequest } from "@/shared/api/client";

export const getProducts = (params = {}, options = {}) =>
  apiRequest("/products", {
    ...options,
    method: "GET",
    query: params,
  });

export const getFeaturedProducts = (params = {}, options = {}) =>
  apiRequest("/products/featured", {
    ...options,
    method: "GET",
    query: params,
  });

export const getProductBySlug = (slug, options = {}) =>
  apiRequest(`/products/slug/${encodeURIComponent(slug)}`, {
    ...options,
    method: "GET",
  });
