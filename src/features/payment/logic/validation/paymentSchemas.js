import { z } from "zod";
import { onlineOrderRequestSchema } from "@/features/orders/logic/api/orderSchemas";

const identifierSchema = z.union([
  z.string().min(1),
  z.number().positive(),
]);

export const paymentRequestSchema = z.object({
  orderId: identifierSchema,
  amount: z.coerce.number().positive(),
  description: z.string().trim().min(1).max(255),
  purpose: z.enum(["SALE", "COD_DEPOSIT"]).optional(),
}).passthrough();

export const checkoutPaymentRequestSchema = z.object({
  checkout: onlineOrderRequestSchema,
  description: z.string().trim().min(1).max(255).optional(),
});

export const checkoutPaymentAttemptSchema = z.object({
  id: identifierSchema,
  status: z.enum([
    "CREATED",
    "PENDING",
    "SUCCEEDED",
    "FAILED",
    "EXPIRED",
    "CANCELLED",
  ]),
  provider: z.enum(["ZALOPAY", "VNPAY"]),
  purpose: z.enum(["SALE", "COD_DEPOSIT"]),
  amount: z.coerce.number().positive(),
  orderId: identifierSchema.nullable(),
  failureCode: z.string().nullable().optional(),
  failureMessage: z.string().nullable().optional(),
}).passthrough();

export const vnpayReturnSchema = z.object({
  valid: z.boolean(),
  responseCode: z.string().nullable().optional(),
  transactionStatus: z.string().nullable().optional(),
  attemptId: identifierSchema.nullable().optional(),
  attemptStatus: z.string().nullable().optional(),
  orderId: identifierSchema.nullable().optional(),
}).passthrough();