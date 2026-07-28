import { z } from "zod";

import { vietnamPhoneSchema } from "@/shared/validation/schemas";

export const profileInputSchema = z.object({
  phone: vietnamPhoneSchema,
  address: z.string().trim().min(5, "Vui lòng nhập đầy đủ địa chỉ.").max(255),
  isDefault: z.boolean(),
});
