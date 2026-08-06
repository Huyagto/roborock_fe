import { z } from "zod";

export const safeInternalPathSchema = z.string().trim().max(500).refine(
  (value) => !value || (value.startsWith("/") && !value.startsWith("//")),
  "Đường dẫn chuyển tiếp không hợp lệ.",
).catch("");

export const customerSearchParamsSchema = z.object({
  portal: z.enum(["customer", "admin", "staff"]).catch("customer").optional(),
  redirect: safeInternalPathSchema.optional(),
  search: z.union([z.string(), z.array(z.string())]).optional(),
  attemptId: z.coerce.string().trim().max(100).optional(),
  orderId: z.coerce.string().trim().max(100).optional(),
  id: z.coerce.string().trim().max(100).optional(),
}).passthrough();

export function parseSearchParams(schema, params) {
  const result = schema.safeParse(params || {});
  return result.success ? result.data : {};
}
