"use client";

import { useEffect, useState } from "react";

import { customerApi } from "./customerApi";

export function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function slugify(value) {
  return normalizeSearchText(value)
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return "Liên hệ";
  return `${new Intl.NumberFormat("vi-VN").format(number)} đ`;
}

export function getImageUrl(item) {
  const galleryImage =
    item?.images?.find((image) => (image.role || "").toUpperCase() !== "THUMBNAIL")?.imageUrl ||
    item?.images?.find((image) => (image.role || "").toUpperCase() !== "THUMBNAIL")?.url ||
    item?.productImages?.find((image) => (image.role || "").toUpperCase() !== "THUMBNAIL")?.imageUrl ||
    item?.productImages?.find((image) => (image.role || "").toUpperCase() !== "THUMBNAIL")?.url;

  return (
    galleryImage ||
    item?.primaryImage ||
    item?.imageUrl ||
    item?.heroImageUrl ||
    item?.desktopImageUrl ||
    item?.mobileImageUrl ||
    item?.posterUrl ||
    item?.thumbnailUrl ||
    item?.thumbnail ||
    item?.image ||
    item?.images?.find((image) => image.isPrimary)?.url ||
    item?.images?.[0]?.url ||
    item?.productImages?.find((image) => image.isPrimary)?.url ||
    item?.productImages?.[0]?.url ||
    ""
  );
}

export function getProductImages(product) {
  const images = [
    ...(Array.isArray(product?.productImages) ? product.productImages : []),
    ...(Array.isArray(product?.images) ? product.images : []),
  ]
    .map((image) => ({
      url: image.imageUrl || image.url || image.src || "",
      alt: image.alt || product?.name || product?.title || "",
      isPrimary: Boolean(image.isPrimary),
      role: image.role || "",
      width: image.width,
      height: image.height,
      sortOrder: Number(image.sortOrder || 0),
    }))
    .filter((image) => image.url)
    .sort((a, b) => imageDisplayRank(a) - imageDisplayRank(b) || a.sortOrder - b.sortOrder);

  const fallback = getImageUrl(product);
  return images.length ? images : fallback ? [{ url: fallback, alt: product?.name || product?.title || "" }] : [];
}

function imageDisplayRank(image) {
  const role = String(image.role || "").toUpperCase();
  const isThumbnail = role === "THUMBNAIL";
  const maxSide = Math.max(Number(image.width) || 0, Number(image.height) || 0);
  const isTinyThumbnail = isThumbnail && maxSide > 0 && maxSide < 240;

  if (!isThumbnail && image.isPrimary) return 0;
  if (!isThumbnail) return 1;
  if (image.isPrimary) return 2;
  if (isTinyThumbnail) return 3;
  return 3;
}

export function mapProduct(product) {
  const images = getProductImages(product);
  const productSlug = slugify(product.slug || product.name || product.title || product.id);
  const categorySlug = slugify(product.category?.slug || product.category?.name || product.categorySlug || "robot-hut-bui");
  return {
    id: product.id,
    slug: productSlug,
    name: product.name || product.title || "Sản phẩm",
    vendor: product.vendor || product.brand || "Roborock Vietnam",
    price: formatPrice(product.priceOnline ?? product.price ?? product.salePrice),
    rawPrice: product.priceOnline ?? product.price ?? product.salePrice,
    badge: product.badge || (product.isFeatured ? "Nổi bật" : ""),
    categorySlug,
    categoryName: product.category?.name || product.categoryName || "",
    description: product.shortDescription || product.description || "",
    image: images[0]?.url || "",
    images,
    href: `/products/${categorySlug}/${productSlug}`,
    colors: Array.isArray(product.swatches) && product.swatches.length ? product.swatches : ["#000"],
    source: product,
  };
}

export function mapProductDetail(product) {
  const mapped = mapProduct(product);
  const source = product || {};
  const detailImages = mapped.images.filter((image, index) => {
    const role = String(image.role || "").toUpperCase();
    return role === "DETAIL" || (role !== "THUMBNAIL" && index > 0);
  });

  return {
    ...mapped,
    shortDescription: source.shortDescription || mapped.description || "",
    fullDescription: source.description || "",
    brand: source.brand || mapped.vendor || "Roborock",
    badge: source.badge || mapped.badge || "",
    features: Array.isArray(source.features) ? source.features.filter(Boolean) : [],
    specifications: Array.isArray(source.specifications) ? source.specifications.filter(Boolean) : [],
    variants: Array.isArray(source.variants) ? source.variants : [],
    heroImage: mapped.images[0]?.url || mapped.image || "",
    detailImages,
  };
}

export function mapCategory(category, products = []) {
  const slug = slugify(category.slug || category.name || category.title || category.id);
  return {
    id: category.id,
    slug,
    title: category.name || category.title || "Danh mục",
    subtitle: category.description || "",
    count: products.filter((product) => product.categorySlug === slug).length,
    image: getImageUrl(category),
    href: `/products/${slug}`,
    source: category,
  };
}

export function useCustomerResource(loader, deps = [], initialData = null) {
  const [state, setState] = useState({ data: initialData, status: "loading" });

  useEffect(() => {
    let cancelled = false;

    loader()
      .then((data) => {
        if (!cancelled) setState({ data: data ?? initialData, status: "ready" });
      })
      .catch((error) => {
        console.error("Failed to load customer resource", error);
        if (!cancelled) setState({ data: initialData, status: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, deps);

  return state;
}

export function useProducts(params) {
  return useCustomerResource(async () => (await customerApi.listProducts(params)).map(mapProduct), [JSON.stringify(params || {})], []);
}

export function useProduct(slug) {
  return useCustomerResource(
    async () => {
      if (!slug) return null;
      return mapProductDetail(await customerApi.getProduct(slug));
    },
    [slug],
    null,
  );
}

export function useCategories(params) {
  return useCustomerResource(async () => {
    const [categories, products] = await Promise.all([
      customerApi.listCategories(params),
      customerApi.listProducts(),
    ]);
    const mappedProducts = products.map(mapProduct);
    return categories.map((category) => mapCategory(category, mappedProducts));
  }, [JSON.stringify(params || {})], []);
}

export function useSection(sectionKey) {
  return useCustomerResource(async () => {
    try {
      return await customerApi.getSection(sectionKey);
    } catch (error) {
      if (error?.code === "PAGE_SECTION_NOT_FOUND" || error?.status === 404) return null;
      throw error;
    }
  }, [sectionKey]);
}

export function useSections(params) {
  return useCustomerResource(() => customerApi.listSections(params), [JSON.stringify(params || {})], []);
}
