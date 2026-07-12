import { z } from "zod";

import { idSchema, vietnamPhoneSchema } from "@/shared/validation/schemas";

export const paymentRequestSchema = z.object({
  orderId: z.union([z.string().min(1), z.number().positive()]),
  amount: z.coerce.number().positive(),
  description: z.string().trim().min(1).max(255),
}).passthrough();

export const onlineOrderRequestSchema = z.object({
  paymentMethod: z.enum(["COD", "ZALOPAY", "VNPAY"]),
  shipping: z.object({
    name: z.string().trim().min(2),
    phone: vietnamPhoneSchema,
  }).passthrough(),
  items: z.array(z.object({ productId: idSchema, quantity: z.coerce.number().int().min(1).max(99) })).min(1),
}).passthrough();

export const ticketRequestSchema = z.object({
  type: z.string().trim().min(1),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(5000),
  orderId: idSchema.optional(),
  productId: idSchema.optional(),
}).passthrough();
