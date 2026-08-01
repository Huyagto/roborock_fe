import { API_ENDPOINTS } from "./endpoints";
import { toApiError } from "./errors";
import { publicEnv } from "@/shared/validation/env";
import { apiPayloadSchema, jsonBodySchema, querySchema } from "@/shared/validation/schemas";
import { parseWithSchema } from "@/shared/validation/validation";

const API_BASE = publicEnv.NEXT_PUBLIC_API_URL || "/api";
const GET_RESPONSE_CACHE_TTL = 30_000;
const AUTHENTICATED_GET_RESPONSE_CACHE_TTL = 5_000;
const DEFAULT_REQUEST_TIMEOUT_MS = 12_000;
const MAX_CONCURRENT_BROWSER_GET_REQUESTS = 8;
const pendingGetRequests = new Map();
const getResponseCache = new Map();
const pendingGetSlots = [];
let activeBrowserGetRequests = 0;
let refreshAccessTokenPromise = null;

const TOKEN_KEY = "auth_access_token";
const REFRESH_TOKEN_KEY = "auth_refresh_token";

function releaseBrowserGetSlot() {
  const next = pendingGetSlots.shift();
  if (next) {
    next();
    return;
  }
  activeBrowserGetRequests = Math.max(0, activeBrowserGetRequests - 1);
}

function acquireBrowserGetSlot() {
  if (activeBrowserGetRequests < MAX_CONCURRENT_BROWSER_GET_REQUESTS) {
    activeBrowserGetRequests += 1;
    return Promise.resolve();
  }
  return new Promise((resolve) => pendingGetSlots.push(resolve));
}

async function withBrowserGetSlot(task) {
  if (typeof window === "undefined") return task();

  await acquireBrowserGetSlot();
  try {
    return await task();
  } finally {
    releaseBrowserGetSlot();
  }
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function queryString(params = {}) {
  const validatedParams = parseWithSchema(querySchema, params, "Query params");
  const search = new URLSearchParams();

  Object.entries(validatedParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, value);
    }
  });

  const value = search.toString();
  return value ? `?${value}` : "";
}

function setAccessToken(accessToken) {
  if (typeof window === "undefined" || !accessToken) return;
  clearApiCache();
  localStorage.setItem(TOKEN_KEY, accessToken);
}

export function clearApiCache() {
  pendingGetRequests.clear();
  getResponseCache.clear();
}

function clearAuthStorage() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem("auth_user");
  clearApiCache();
}

function withQuery(path, query) {
  return query ? `${path}${queryString(query)}` : path;
}

function getRequestMethod(options) {
  return String(options.method || "GET").toUpperCase();
}

function buildGetCacheKey(requestPath, options, headers) {
  const locale = headers.get("Accept-Language") || "";
  const identity = headers.get("Authorization") || "anonymous";
  return `${requestPath}::${options.credentials || "include"}::${locale}::${identity}`;
}

function readCachedGetResponse(cacheKey, ttl) {
  const cached = getResponseCache.get(cacheKey);
  if (!cached) return null;

  if (Date.now() - cached.timestamp > ttl) {
    getResponseCache.delete(cacheKey);
    return null;
  }

  return cached.data;
}

function writeCachedGetResponse(cacheKey, data) {
  getResponseCache.set(cacheKey, {
    data,
    timestamp: Date.now(),
  });
}

function unwrapApiPayload(payload) {
  if (!payload || typeof payload !== "object") return payload;
  return Object.prototype.hasOwnProperty.call(payload, "data") ? payload.data : payload;
}

function refreshAccessToken() {
  if (refreshAccessTokenPromise) return refreshAccessTokenPromise;

  refreshAccessTokenPromise = (async () => {
    const response = await fetch(`${API_BASE}${API_ENDPOINTS.auth.refresh}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const payload = await response.json().catch(() => ({}));

    if (!response.ok || payload.success === false) {
      clearAuthStorage();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth:logout"));
      }
      return null;
    }

    if (payload.data?.accessToken) setAccessToken(payload.data.accessToken);
    if (payload.data?.user) localStorage.setItem("auth_user", JSON.stringify(payload.data.user));

    return payload.data?.accessToken || null;
  })().finally(() => {
    refreshAccessTokenPromise = null;
  });

  return refreshAccessTokenPromise;
}

export async function apiRequest(path, options = {}) {
  const requestPath = withQuery(path, options.query);
  const headers = new Headers(options.headers);
  const method = getRequestMethod(options);
  const hasBody = options.body !== undefined;
  const isFormData = options.body instanceof FormData;
  const validatedBody = hasBody && !isFormData
    ? parseWithSchema(options.requestSchema || jsonBodySchema, options.body, "Request body")
    : options.body;

  if (hasBody && !isFormData) {
    headers.set("Content-Type", "application/json");
  }

  const token = getToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const hasAuthorization = headers.has("Authorization");
  const isGetRequest = method === "GET" && !hasBody;
  const shouldCacheGetResponse =
    isGetRequest && options.cache !== "no-store" && !options.disableCache;
  const shouldDedupeGetRequest = isGetRequest && !options.disableDedupe;
  const cacheKey = isGetRequest ? buildGetCacheKey(requestPath, options, headers) : "";

  if (shouldCacheGetResponse) {
    const cacheTtl = options.cacheTtl ?? (
      hasAuthorization ? AUTHENTICATED_GET_RESPONSE_CACHE_TTL : GET_RESPONSE_CACHE_TTL
    );
    const cachedData = readCachedGetResponse(cacheKey, cacheTtl);
    if (cachedData !== null) {
      return cachedData;
    }
  }

  if (shouldDedupeGetRequest) {
    const pendingRequest = pendingGetRequests.get(cacheKey);
    if (pendingRequest) {
      return pendingRequest;
    }
  }

  const executeRequest = async () => {
    const timeoutSignal = AbortSignal.timeout(options.timeoutMs || DEFAULT_REQUEST_TIMEOUT_MS);
    const requestSignal = options.signal
      ? AbortSignal.any([options.signal, timeoutSignal])
      : timeoutSignal;
    const fetchRequest = () => fetch(`${API_BASE}${requestPath}`, {
      ...options,
      method,
      credentials: options.credentials || "include",
      headers,
      query: undefined,
      body: hasBody && !isFormData ? JSON.stringify(validatedBody) : validatedBody,
      signal: requestSignal,
    });
    const response = isGetRequest
      ? await withBrowserGetSlot(fetchRequest)
      : await fetchRequest();

    const rawPayload = await response.json().catch(() => ({}));
    const payload = parseWithSchema(apiPayloadSchema, rawPayload, "API response");

    if (response.status === 401 && !options.__retried) {
      const nextToken = await refreshAccessToken();
      if (nextToken) {
        return apiRequest(path, { ...options, __retried: true });
      }
    }

    if (!response.ok || payload.success === false) {
      throw toApiError(response, payload);
    }

    if (!isGetRequest) clearApiCache();

    const responseData = options.responseSchema
      ? parseWithSchema(options.responseSchema, unwrapApiPayload(payload), "API response data")
      : unwrapApiPayload(payload);

    if (shouldCacheGetResponse) {
      writeCachedGetResponse(cacheKey, responseData);
    }

    return responseData;
  };

  if (!shouldDedupeGetRequest) {
    return executeRequest();
  }

  const requestPromise = executeRequest().finally(() => {
    pendingGetRequests.delete(cacheKey);
  });
  pendingGetRequests.set(cacheKey, requestPromise);
  return requestPromise;
}

export { clearAuthStorage };
