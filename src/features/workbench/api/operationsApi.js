import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export const operationsApi = {
  reconcilePayments: (body = { limit: 50 }) => apiResource.post(API_ENDPOINTS.payment.reconcile, body),
  listPaymentReconciliationRuns: (params = {}) => apiResource.get(API_ENDPOINTS.payment.reconciliationRuns, { query: params }),
};
