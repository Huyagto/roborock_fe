import { apiResource } from "@/shared/api/resource";

const TECH_BASE_URL = "/tech";

export const techApi = {
  getDiagnostics: async (params = {}) => {
    return apiResource.get(`${TECH_BASE_URL}/diagnostics`, { query: params });
  },

  saveDiagnostic: async (body = {}) => {
    return apiResource.post(`${TECH_BASE_URL}/diagnostics`, body);
  },

  uploadDiagnosticEvidence: async (diagnosticId, files = []) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    return apiResource.upload(`${TECH_BASE_URL}/diagnostics/${diagnosticId}/evidence`, formData);
  },

  escalateCase: async (body = {}) => {
    return apiResource.post(`${TECH_BASE_URL}/escalations`, body);
  },

  getParts: async (params = {}) => {
    return apiResource.get(`${TECH_BASE_URL}/parts`, { query: params });
  },
};

export default techApi;
