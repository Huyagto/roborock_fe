import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { PAYMENT_OPERATION_IDS } from "./paymentOperationIds";
import { paymentRequestSchema } from "../validation/paymentSchemas";

export function createZaloPayPayment(body) {
  return apiResource.post(buildApiOperationPath(PAYMENT_OPERATION_IDS.createZaloPay), body, {
    requestSchema: paymentRequestSchema,
    headers: { "Idempotency-Key": crypto.randomUUID() },
  });
}

export function createVnpayPayment(body) {
  return apiResource.post(buildApiOperationPath(PAYMENT_OPERATION_IDS.createVnpay), body, {
    requestSchema: paymentRequestSchema,
    headers: { "Idempotency-Key": crypto.randomUUID() },
  });
}
