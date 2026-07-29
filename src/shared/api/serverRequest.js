import "server-only";

import { publicEnv } from "@/shared/validation/env";

// Server-side transport shared by every domain gateway.
const API_BASE = publicEnv.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const DEFAULT_REVALIDATE = 60;
const NETWORK_RETRY_DELAYS = [150, 400];

function queryString(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") search.set(key, value);
  });
  const value = search.toString();
  return value ? `?${value}` : "";
}

export async function serverApiRequest(path, options = {}) {
  const requestUrl = `${API_BASE}${path}${queryString(options.query)}`;
  let response;

  for (let attempt = 0; attempt <= NETWORK_RETRY_DELAYS.length; attempt += 1) {
    try {
      response = await fetch(requestUrl, {
        method: options.method || "GET",
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
        next: options.next || { revalidate: DEFAULT_REVALIDATE },
      });
      break;
    } catch (error) {
      const retryDelay = NETWORK_RETRY_DELAYS[attempt];
      if (retryDelay === undefined) {
        throw new Error(`Không thể kết nối API (${requestUrl}).`, { cause: error });
      }

      await new Promise((resolve) => setTimeout(resolve, retryDelay));
    }
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    const error = new Error(payload.message || `Request failed: ${response.status}`);
    error.status = response.status;
    error.code = payload.code;
    throw error;
  }

  return payload.data;
}
