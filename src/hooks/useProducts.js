"use client";

import { useEffect, useState } from "react";
import { getProducts } from "@/services/product.service";

function emptyPagination(params = {}) {
  return {
    total: 0,
    page: Number(params.page) || 1,
    limit: Number(params.limit) || 12,
    totalPages: 0,
  };
}

export default function useProducts(params = {}, { enabled = true } = {}) {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(() => emptyPagination(params));
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  const serializedParams = JSON.stringify(params);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const controller = new AbortController();
    const requestParams = JSON.parse(serializedParams);

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await getProducts(requestParams, { signal: controller.signal });

        setProducts(Array.isArray(data?.items) ? data.items : []);
        setPagination(data?.pagination || emptyPagination(requestParams));
      } catch (err) {
        if (controller.signal.aborted) return;
        setProducts([]);
        setPagination(emptyPagination(requestParams));
        setError(err);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => controller.abort();
  }, [enabled, serializedParams]);

  return {
    products,
    pagination,
    loading,
    error,
  };
}
