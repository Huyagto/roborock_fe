import "server-only";

import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { normalizeListResponse } from "@/shared/api/response";
import { serverApiRequest } from "@/features/customer/data/serverApiRequest";
import { mapCategory } from "../model/categoryMappers";
import { mapProduct, mapProductDetail } from "../model/productMappers";

function mapMenuProduct(product) {
  return {
    id: product?.id,
    name: product?.name || "",
    slug: product?.slug || "",
    brand: product?.brand || "",
    priceOnline: product?.priceOnline ?? product?.price ?? 0,
    thumbnail: product?.thumbnail || "",
    imageUrl: product?.thumbnail || product?.images?.[0]?.imageUrl || "",
    categorySlug: product?.category?.slug || product?.categorySlug || "",
    category: product?.category
      ? { slug: product.category.slug || "", name: product.category.name || "" }
      : null,
    images: Array.isArray(product?.images)
      ? product.images.slice(0, 2).map((image) => ({
          imageUrl: image?.imageUrl || image?.url || "",
          url: image?.url || image?.imageUrl || "",
          alt: image?.alt || "",
          role: image?.role || "",
          isPrimary: Boolean(image?.isPrimary),
          sortOrder: Number(image?.sortOrder || 0),
        }))
      : [],
    variants: Array.isArray(product?.variants)
      ? product.variants.slice(0, 4).map((variant) => ({
          colorName: variant?.colorName || "",
          colorHex: variant?.colorHex || "",
          name: variant?.name || "",
          thumbnail: variant?.thumbnail || "",
        }))
      : [],
  };
}

export async function getServerProducts(params = {}, options = {}) {
  const products = await getServerRawProducts(params, options);
  return products.map(mapProduct);
}

export async function getServerRawProducts(params = {}, options = {}) {
  return normalizeListResponse(
    await serverApiRequest(API_ENDPOINTS.client.products, {
      ...options,
      query: { limit: 100, view: "catalog", ...params },
    }),
  );
}

export async function getServerMenuProducts(params = {}, options = {}) {
  const products = await getServerRawProducts(params, options);
  return products.map(mapMenuProduct);
}

export async function getServerProduct(slug, options = {}) {
  if (!slug) return null;
  return mapProductDetail(await serverApiRequest(API_ENDPOINTS.client.productDetail(slug), options));
}

export async function getServerCategories(params = {}, options = {}, includeCounts = true) {
  const categories = normalizeListResponse(
    await serverApiRequest(API_ENDPOINTS.client.categories, {
      ...options,
      query: { limit: 100, ...params },
    }),
  );
  if (!includeCounts) return categories.map((category) => mapCategory(category, []));

  const products = await getServerProducts({}, options);
  return categories.map((category) => mapCategory(category, products));
}
