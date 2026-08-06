import { z } from "zod";
import { idSchema, vietnamPhoneSchema } from "@/shared/validation/schemas";

export const onlineOrderRequestSchema = z.object({
  paymentMethod: z.enum(["COD", "ZALOPAY", "VNPAY"]),
  codDepositProvider: z.enum(["ZALOPAY", "VNPAY"]).optional(),
  shipping: z.object({
    name: z.string().trim().min(2),
    phone: vietnamPhoneSchema,
  }).passthrough(),
  items: z.array(z.object({ productId: idSchema, quantity: z.coerce.number().int().min(1).max(99) })).min(1),
}).passthrough();
