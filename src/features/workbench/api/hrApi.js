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

  getCandidate(id) {
    return apiResource.get(`${API_ENDPOINTS.hr.candidates}/${id}`);
  },

  createCandidate(body) {
    return apiResource.post(API_ENDPOINTS.hr.candidates, body);
  },

  updateCandidate(id, body) {
    return apiResource.patch(`${API_ENDPOINTS.hr.candidates}/${id}`, body);
  },

  removeCandidate(id) {
    return apiResource.delete(`${API_ENDPOINTS.hr.candidates}/${id}`);
  },
};

export default hrApi;
