import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export const hrApi = {
  getAttendance(params = {}) {
    return apiResource.get(API_ENDPOINTS.hr.attendance, { query: params });
  },
  
  getPayroll(params = {}) {
    return apiResource.get(API_ENDPOINTS.hr.payroll, { query: params });
  },

  getCandidates(params = {}) {
    return apiResource.get(API_ENDPOINTS.hr.candidates, { query: params });
  },

  createCandidate(body) {
    return apiResource.post(API_ENDPOINTS.hr.candidates, body);
  },
};

export default hrApi;
