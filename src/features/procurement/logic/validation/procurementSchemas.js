import { z } from "zod";

import { idSchema } from "@/shared/validation/schemas";

const importLineSchema = z.object({
  productId: idSchema,
  quantity: z.coerce.number().int().positive(),
}).passthrough();

export const warehouseImportSchema = z.object({
  warehouseId: idSchema,
  items: z.array(importLineSchema).min(1),
}).passthrough();
