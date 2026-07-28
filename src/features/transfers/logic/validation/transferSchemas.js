import { z } from "zod";

import { idSchema } from "@/shared/validation/schemas";

const transferLineSchema = z.object({
  productId: idSchema,
  quantity: z.coerce.number().int().positive(),
}).passthrough();

export const warehouseTransferSchema = z.object({
  fromWarehouseId: idSchema,
  toWarehouseId: idSchema,
  items: z.array(transferLineSchema).min(1),
}).refine((data) => data.fromWarehouseId !== data.toWarehouseId, {
  message: "Kho đi và kho đến phải khác nhau.",
  path: ["toWarehouseId"],
});
