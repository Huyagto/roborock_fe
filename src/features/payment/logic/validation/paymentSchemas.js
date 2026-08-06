import { z } from "zod";

export const paymentRequestSchema = z.object({
  orderId: z.union([z.string().min(1), z.number().positive()]),
  amount: z.coerce.number().positive(),
  description: z.string().trim().min(1).max(255),
  purpose: z.enum(["SALE", "COD_DEPOSIT"]).optional(),
}).passthrough();
