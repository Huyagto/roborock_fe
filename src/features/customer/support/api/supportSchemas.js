import { z } from "zod";
import { idSchema } from "@/shared/validation/schemas";

export const ticketRequestSchema = z.object({
  type: z.string().trim().min(1),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(5000),
  orderId: idSchema.optional(),
  productId: idSchema.optional(),
}).passthrough();
