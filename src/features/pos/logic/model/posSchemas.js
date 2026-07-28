import { z } from "zod";
import { idSchema } from "@/shared/validation/schemas";

export const posSaleItemSchema = z.object({
  productId: idSchema,
  quantity: z.coerce.number().int().min(1).max(99),
  price: z.coerce.number().nonnegative(),
});

export const posCartSchema = z.array(posSaleItemSchema)
  .min(1, "Vui lòng chọn sản phẩm vào giỏ POS.");

export const posSaleSchema = z.object({
  branchId: idSchema,
  customerId: idSchema.optional(),
  paymentMethod: z.enum(["CASH", "CARD", "BANK_TRANSFER"]),
  markAsPaid: z.boolean(),
  note: z.string().trim().max(1000).optional(),
  items: posCartSchema,
});

export const posQuantitySchema = z.coerce.number()
  .int()
  .min(0)
  .max(99);

export const posCashSchema = z.coerce.number().nonnegative();
