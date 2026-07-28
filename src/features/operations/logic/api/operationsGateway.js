import { PAYMENT_OPERATION_IDS } from "@/features/payment/logic/api/paymentOperationIds";
import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";

export const operationsGateway = {
  reconcilePayments: (body = { limit: 50 }) =>
    apiResource.post(buildApiOperationPath(PAYMENT_OPERATION_IDS.reconcile), body),
  listPaymentReconciliationRuns: (params = {}) =>
    apiResource.get(
      buildApiOperationPath(PAYMENT_OPERATION_IDS.listReconciliationRuns),
      { query: params },
    ),
};
