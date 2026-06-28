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
    return apiRequest(this.basePath, {
      method: "POST",
      body,
    });
  }

  update(id, body) {
    return apiRequest(`${this.basePath}/${id}`, {
      method: "PATCH",
      body,
    });
  }

  remove(id) {
    return apiRequest(`${this.basePath}/${id}`, {
      method: "DELETE",
    });
  }
}