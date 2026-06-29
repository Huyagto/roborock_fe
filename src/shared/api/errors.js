export class ApiError extends Error {
  constructor({ status, code, message, details }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function toApiError(response, payload = {}) {
  return new ApiError({
    status: response?.status || 500,
    code: payload.error?.code || (response?.status === 401 ? "UNAUTHENTICATED" : "REQUEST_ERROR"),
    message: payload.error?.message || payload.message || "Request failed",
    details: payload.error?.details || null,
  });
}
