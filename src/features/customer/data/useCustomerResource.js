"use client";

import { useEffect, useEffectEvent, useState } from "react";

const resourceCache = new Map();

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
