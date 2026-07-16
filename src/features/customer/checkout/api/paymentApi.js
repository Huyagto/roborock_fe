import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";
import { paymentRequestSchema } from "./paymentSchemas";

export function createZaloPayPayment(body) {
  return apiResource.post(API_ENDPOINTS.payment.createZaloPay, body, {
    requestSchema: paymentRequestSchema,
    headers: { "Idempotency-Key": crypto.randomUUID() },
  });
}

export function createVnpayPayment(body) {
  return apiResource.post(API_ENDPOINTS.payment.createVnpay, body, {
    requestSchema: paymentRequestSchema,
    headers: { "Idempotency-Key": crypto.randomUUID() },
  });
}
