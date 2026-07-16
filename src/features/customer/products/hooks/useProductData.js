"use client";

import { useCustomerResource } from "@/features/customer/data/useCustomerResource";
import { getProduct, listCategories, listProducts } from "../api/productApi";
import { mapCategory } from "../model/categoryMappers";
import { mapProduct, mapProductDetail } from "../model/productMappers";

export function useProducts(params, initialData = null) {
  const paramsKey = JSON.stringify(params || {});
  return useCustomerResource(
    async () => (await listProducts(params)).map(mapProduct),
    [paramsKey],
    initialData,
    `products:${paramsKey}`,
  );
}

export function useProduct(slug, initialData = null) {
  return useCustomerResource(
    async () => {
      if (!slug) return null;
      return mapProductDetail(await getProduct(slug));
    },
    [slug],
    initialData,
    slug ? `product:${slug}` : "",
  );
}

export function useCategories(params, options = {}, initialData = null) {
  const paramsKey = JSON.stringify(params || {});
  const includeCounts = options.includeCounts !== false;
  const cacheKey = JSON.stringify({ params: params || {}, includeCounts });

  return useCustomerResource(async () => {
    const categories = await listCategories(params);
    if (!includeCounts) return categories.map((category) => mapCategory(category, []));

    const products = await listProducts();
    const mappedProducts = products.map(mapProduct);
    return categories.map((category) => mapCategory(category, mappedProducts));
  }, [paramsKey, includeCounts], initialData, `categories:${cacheKey}`);
}
