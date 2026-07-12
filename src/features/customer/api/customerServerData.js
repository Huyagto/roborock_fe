import "server-only";

import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { publicEnv } from "@/shared/validation/env";

import { mapCategory, mapProduct, mapProductDetail } from "./customerMappers";

const API_BASE = publicEnv.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const DEFAULT_REVALIDATE = 60;

function queryString(params = {}) {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, value);
    }
  });

  const value = search.toString();
  return value ? `?${value}` : "";
}

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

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
      ? {
          slug: product.category.slug || "",
          name: product.category.name || "",
        }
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

async function serverApiRequest(path, options = {}) {
  const requestPath = `${path}${queryString(options.query)}`;
  const response = await fetch(`${API_BASE}${requestPath}`, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    next: options.next || { revalidate: DEFAULT_REVALIDATE },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    const error = new Error(payload.message || `Request failed: ${response.status}`);
    error.status = response.status;
    error.code = payload.code;
    throw error;
  }

  return payload.data;
}

export async function getServerSection(sectionKey, options = {}) {
  try {
    return await serverApiRequest(`${API_ENDPOINTS.client.pageSections}/${sectionKey}`, options);
  } catch (error) {
    if (error?.status === 404 || error?.code === "PAGE_SECTION_NOT_FOUND") return null;
    throw error;
  }
}

export async function getServerSections(params = {}, options = {}) {
  return normalizeList(
    await serverApiRequest(API_ENDPOINTS.client.pageSections, {
      ...options,
      query: params,
    }),
  );
}

export async function getServerVideos(params = {}, options = {}) {
  return normalizeList(
    await serverApiRequest(API_ENDPOINTS.client.videos, {
      ...options,
      query: params,
    }),
  );
}

export async function getServerProducts(params = {}, options = {}) {
  const products = normalizeList(
    await serverApiRequest(API_ENDPOINTS.client.products, {
      ...options,
      query: { limit: 100, view: "catalog", ...params },
    }),
  );

  return products.map(mapProduct);
}

export async function getServerRawProducts(params = {}, options = {}) {
  return normalizeList(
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
  const categories = normalizeList(
    await serverApiRequest(API_ENDPOINTS.client.categories, {
      ...options,
      query: { limit: 100, ...params },
    }),
  );

  if (!includeCounts) {
    return categories.map((category) => mapCategory(category, []));
  }

  const products = await getServerProducts({}, options);
  return categories.map((category) => mapCategory(category, products));
}

export async function getServerBranches(params = {}, options = {}) {
  return normalizeList(
    await serverApiRequest(API_ENDPOINTS.client.branches, {
      ...options,
      query: params,
    }),
  );
}

export async function getCustomerPublicLayoutData() {
  const [navbarSection, footerSection, menuProducts] = await Promise.all([
    getServerSection("layout.customer-navbar"),
    getServerSection("layout.customer-footer"),
    getServerMenuProducts({ limit: 100, status: "ACTIVE" }),
  ]);

  return {
    navbarSection,
    footerSection,
    menuProducts,
  };
}
