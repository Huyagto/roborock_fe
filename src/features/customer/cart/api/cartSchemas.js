import { z } from "zod";

export const cartMutationSchema = z.object({
  productId: z.coerce.number().int().positive("Sản phẩm không hợp lệ."),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const guestCartItemSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  image: z.string().optional().default(""),
  name: z.string().min(1),
  sku: z.string().optional().default("ROBOROCK"),
  price: z.coerce.number().nonnegative(),
  qty: z.coerce.number().int().min(1).max(99),
  active: z.boolean().optional().default(true),
}).passthrough();

export const guestCartSchema = z.array(guestCartItemSchema);
