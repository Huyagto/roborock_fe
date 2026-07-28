import { z } from "zod";

import { idSchema } from "@/shared/validation/schemas";

export const stocktakingSchema = z.object({
  warehouseId: idSchema,
  items: z.array(z.object({
    productId: idSchema,
    actualQuantity: z.coerce.number().int().nonnegative(),
  })).min(1),
}).passthrough();

export const faultyProductSchema = z.object({
  warehouseId: idSchema,
  productId: idSchema,
  quantity: z.coerce.number().int().positive(),
  reason: z.string().trim().min(5),
}).passthrough();
