import { apiResource } from "@/shared/api/resource";

const BDO_BASE_URL = "/bdo";

export const bdoApi = {
  getPartners: async (params = {}) => {
    return apiResource.get(`${BDO_BASE_URL}/partners`, { query: params });
  },
  
  getCampaigns: async (params = {}) => {
    return apiResource.get(`${BDO_BASE_URL}/campaigns`, { query: params });
  },

  getLeads: async (params = {}) => {
    return apiResource.get(`${BDO_BASE_URL}/leads`, { query: params });
  },

  getContracts: async (params = {}) => {
    return apiResource.get(`${BDO_BASE_URL}/contracts`, { query: params });
  },

  getPerformanceSummary: async (params = {}) => {
    return apiResource.get(`${BDO_BASE_URL}/performance`, { query: params });
  }
};

export default bdoApi;
