import { API_ENDPOINTS } from "./endpoints";
import { toApiError } from "./errors";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

const TOKEN_KEY = "auth_access_token";
const REFRESH_TOKEN_KEY = "auth_refresh_token";

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function queryString(params = {}) {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, value);
    }
  });

  const value = search.toString();
  return value ? `?${value}` : "";
}

function getRefreshToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

function setAccessToken(accessToken) {
  if (typeof window === "undefined" || !accessToken) return;
  localStorage.setItem(TOKEN_KEY, accessToken);
}

function clearAuthStorage() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem("auth_user");
}

function withQuery(path, query) {
  return query ? `${path}${queryString(query)}` : path;
}

async function refreshAccessToken() {
  const refreshToken = getRefreshToken();

  const response = await fetch(`${API_BASE}${API_ENDPOINTS.auth.refresh}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: refreshToken ? JSON.stringify({ refreshToken }) : undefined,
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
  if (payload.data?.refreshToken) localStorage.removeItem(REFRESH_TOKEN_KEY);
  if (payload.data?.user) localStorage.setItem("auth_user", JSON.stringify(payload.data.user));

  return payload.data?.accessToken || null;
}

export async function apiRequest(path, options = {}) {
  const requestPath = withQuery(path, options.query);
  const headers = new Headers(options.headers);
  const hasBody = options.body !== undefined;
  const isFormData = options.body instanceof FormData;

  if (hasBody && !isFormData) {
    headers.set("Content-Type", "application/json");
  }

  const token = getToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${requestPath}`, {
    ...options,
    credentials: options.credentials || "include",
    headers,
    query: undefined,
    body: hasBody && !isFormData ? JSON.stringify(options.body) : options.body,
  });

  const payload = await response.json().catch(() => ({}));

  if (response.status === 401 && !options.__retried) {
    const nextToken = await refreshAccessToken();
    if (nextToken) {
      return apiRequest(path, { ...options, __retried: true });
    }
  }

  if (!response.ok || payload.success === false) {
    throw toApiError(response, payload);
  }

  return payload.data;
}

export { clearAuthStorage };
