import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { PAYMENT_OPERATION_IDS } from "./paymentOperationIds";
import {
  checkoutPaymentAttemptSchema,
  checkoutPaymentRequestSchema,
  paymentRequestSchema,
  vnpayReturnSchema,
} from "../validation/paymentSchemas";

export function createCheckoutZaloPayPayment(body) {
  return apiResource.post(
    buildApiOperationPath(PAYMENT_OPERATION_IDS.createCheckoutZaloPay),
    body,
    {
      requestSchema: checkoutPaymentRequestSchema,
      headers: { "Idempotency-Key": crypto.randomUUID() },
    },
  );
}

export function createCheckoutVnpayPayment(body) {
  return apiResource.post(
    buildApiOperationPath(PAYMENT_OPERATION_IDS.createCheckoutVnpay),
    body,
    {
      requestSchema: checkoutPaymentRequestSchema,
      headers: { "Idempotency-Key": crypto.randomUUID() },
    },
  );
}

export function getCheckoutPaymentAttempt(attemptId) {
  return apiResource.get(
    buildApiOperationPath(
      PAYMENT_OPERATION_IDS.getCheckoutAttempt,
      { id: attemptId },
    ),
    {
      responseSchema: checkoutPaymentAttemptSchema,
      cache: "no-store",
      disableCache: true,
      disableDedupe: true,
    },
  );
}

export function verifyVnpayReturn(query) {
  return apiResource.get(
    buildApiOperationPath(PAYMENT_OPERATION_IDS.verifyVnpayReturn),
    {
      query,
      responseSchema: vnpayReturnSchema,
      cache: "no-store",
      disableCache: true,
      disableDedupe: true,
    },
  );
}

export function createZaloPayPayment(body) {
  return apiResource.post(
    buildApiOperationPath(PAYMENT_OPERATION_IDS.createZaloPay),
    body,
    {
      requestSchema: paymentRequestSchema,
      headers: { "Idempotency-Key": crypto.randomUUID() },
    },
  );
}

export function createVnpayPayment(body) {
  return apiResource.post(
    buildApiOperationPath(PAYMENT_OPERATION_IDS.createVnpay),
    body,
    {
      requestSchema: paymentRequestSchema,
      headers: { "Idempotency-Key": crypto.randomUUID() },
    },
  );
}