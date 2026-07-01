import { apiResource } from "@/shared/api/resource";

const TECH_BASE_URL = "/tech";

export const techApi = {
  getAppointments: async (params = {}) => {
    return apiResource.get(`${TECH_BASE_URL}/appointments`, { query: params });
  },

  getDiagnostics: async (params = {}) => {
    return apiResource.get(`${TECH_BASE_URL}/diagnostics`, { query: params });
  },

  saveDiagnostic: async (body = {}) => {
    return apiResource.post(`${TECH_BASE_URL}/diagnostics`, body);
  },

  escalateCase: async (body = {}) => {
    return apiResource.post(`${TECH_BASE_URL}/escalations`, body);
  },

  getParts: async (params = {}) => {
    return apiResource.get(`${TECH_BASE_URL}/parts`, { query: params });
  },
};

export default techApi;
