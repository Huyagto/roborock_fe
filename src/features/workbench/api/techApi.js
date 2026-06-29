import { apiResource } from "@/shared/api/resource";

const TECH_BASE_URL = "/tech";

export const techApi = {
  getAppointments: async (params = {}) => {
    return apiResource.get(`${TECH_BASE_URL}/appointments`, { query: params });
  },
  
  getDiagnostics: async (params = {}) => {
    return apiResource.get(`${TECH_BASE_URL}/diagnostics`, { query: params });
  },

  getParts: async (params = {}) => {
    return apiResource.get(`${TECH_BASE_URL}/parts`, { query: params });
  }
};

export default techApi;
