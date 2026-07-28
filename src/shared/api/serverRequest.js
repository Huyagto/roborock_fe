import "server-only";

import { publicEnv } from "@/shared/validation/env";

// Server-side transport shared by every domain gateway.
const API_BASE = publicEnv.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const DEFAULT_REVALIDATE = 60;

function queryString(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") search.set(key, value);
  });
  const value = search.toString();
  return value ? `?${value}` : "";
}

export async function serverApiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}${queryString(options.query)}`, {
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
