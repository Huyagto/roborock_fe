import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export const afterSalesGateway = Object.freeze({
  listCases: (params = {}) =>
    apiResource.get(API_ENDPOINTS.afterSales.cases, {
      query: params,
    }),
  getCase: (id) =>
    apiResource.get(API_ENDPOINTS.afterSales.detail(id)),
  createCase: (body) =>
    apiResource.post(API_ENDPOINTS.afterSales.cases, body),
});
