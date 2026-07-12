"use client";

import { useEffect, useEffectEvent, useState } from "react";

import { customerApi } from "./customerApi";
import {
  formatPrice,
  getImageUrl,
  getProductImages,
  mapCategory,
  mapProduct,
  mapProductDetail,
  normalizeSearchText,
  slugify,
} from "./customerMappers";

const resourceCache = new Map();

export { formatPrice, getImageUrl, getProductImages, mapCategory, mapProduct, mapProductDetail, normalizeSearchText, slugify };

export function useCustomerResource(loader, deps = [], initialData = null, cacheKey = "") {
  const cached = cacheKey ? resourceCache.get(cacheKey) : null;
  const [state, setState] = useState(() => {
    if (cached?.status === "ready") {
      return { data: cached.data ?? initialData, status: "ready" };
    }

    if (initialData !== null) {
      return { data: initialData, status: "ready" };
    }

    return { data: initialData, status: "loading" };
  });
  const loadResource = useEffectEvent(loader);
  const depsKey = JSON.stringify(deps);

  useEffect(() => {
    let cancelled = false;

    if (initialData !== null) {
      if (cacheKey && !resourceCache.has(cacheKey)) {
        resourceCache.set(cacheKey, { status: "ready", data: initialData });
      }
      queueMicrotask(() => {
        if (!cancelled) setState({ data: initialData, status: "ready" });
      });
      return () => {
        cancelled = true;
      };
    }

    const activeCache = cacheKey ? resourceCache.get(cacheKey) : null;

    if (activeCache?.status === "ready") {
      queueMicrotask(() => {
        if (!cancelled) setState({ data: activeCache.data ?? initialData, status: "ready" });
      });
      return () => {
        cancelled = true;
      };
    }

    const promise =
      activeCache?.promise ||
      Promise.resolve()
        .then(loadResource)
        .then((data) => {
          if (cacheKey) {
            resourceCache.set(cacheKey, { status: "ready", data });
          }
          return data;
        })
        .catch((error) => {
          if (cacheKey) {
            resourceCache.delete(cacheKey);
          }
          throw error;
        });

    if (cacheKey && !activeCache?.promise) {
      resourceCache.set(cacheKey, { status: "loading", promise });
    }

    promise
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
  }, [cacheKey, depsKey, initialData]);

  return state;
}

export function useProducts(params, initialData = null) {
  const paramsKey = JSON.stringify(params || {});
  return useCustomerResource(
    async () => (await customerApi.listProducts(params)).map(mapProduct),
    [paramsKey],
    initialData,
    `products:${paramsKey}`,
  );
}

export function useProduct(slug, initialData = null) {
  return useCustomerResource(
    async () => {
      if (!slug) return null;
      return mapProductDetail(await customerApi.getProduct(slug));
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
    const categories = await customerApi.listCategories(params);

    if (!includeCounts) {
      return categories.map((category) => mapCategory(category, []));
    }

    const products = await customerApi.listProducts();
    const mappedProducts = products.map(mapProduct);
    return categories.map((category) => mapCategory(category, mappedProducts));
  }, [paramsKey, includeCounts], initialData, `categories:${cacheKey}`);
}

export function useSection(sectionKey, initialData = null) {
  return useCustomerResource(async () => {
    try {
      return await customerApi.getSection(sectionKey);
    } catch (error) {
      if (error?.code === "PAGE_SECTION_NOT_FOUND" || error?.status === 404) return null;
      throw error;
    }
  }, [sectionKey], initialData, sectionKey ? `section:${sectionKey}` : "");
}

export function useSections(params, initialData = null) {
  const paramsKey = JSON.stringify(params || {});
  return useCustomerResource(() => customerApi.listSections(params), [paramsKey], initialData, `sections:${paramsKey}`);
}
