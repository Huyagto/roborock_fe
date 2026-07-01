import { apiResource } from "@/shared/api/resource";

const BOD_BASE_URL = "/bod";

export const bodApi = {
  getPartners: async (params = {}) => apiResource.get(`${BOD_BASE_URL}/partners`, { query: params }),
  getCampaigns: async (params = {}) => apiResource.get(`${BOD_BASE_URL}/campaigns`, { query: params }),
  getLeads: async (params = {}) => apiResource.get(`${BOD_BASE_URL}/leads`, { query: params }),
  getContracts: async (params = {}) => apiResource.get(`${BOD_BASE_URL}/contracts`, { query: params }),
  getPerformanceSummary: async (params = {}) => apiResource.get(`${BOD_BASE_URL}/performance`, { query: params }),
};

export default bodApi;
