import { apiRequest, queryString } from "./client";

export class ApiResource {
  constructor(basePath) {
    this.basePath = basePath;
  }

  list(params = {}) {
    return apiRequest(`${this.basePath}${queryString(params)}`);
  }

  get(id) {
    return apiRequest(`${this.basePath}/${id}`);
  }

  create(body) {
    return apiRequest(this.basePath, { method: "POST", body });
  }

  update(id, body) {
    return apiRequest(`${this.basePath}/${id}`, { method: "PATCH", body });
  }

  remove(id) {
    return apiRequest(`${this.basePath}/${id}`, { method: "DELETE" });
  }
}

export const apiResource = {
  get(path, options = {}) {
    return apiRequest(path, { ...options, method: "GET" });
  },

  post(path, body, options = {}) {
    return apiRequest(path, { ...options, method: "POST", body });
  },

  put(path, body, options = {}) {
    return apiRequest(path, { ...options, method: "PUT", body });
  },

  patch(path, body, options = {}) {
    return apiRequest(path, { ...options, method: "PATCH", body });
  },

  delete(path, options = {}) {
    return apiRequest(path, { ...options, method: "DELETE" });
  },

  upload(path, formData, options = {}) {
    return apiRequest(path, { ...options, method: "POST", body: formData });
  },
};
