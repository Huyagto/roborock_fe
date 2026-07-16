import { z } from "zod";
import { emailSchema, idSchema, passwordSchema, vietnamPhoneSchema } from "@/shared/validation/schemas";

export const staffCreateSchema = z.object({
  fullName: z.string().trim().min(2, "Vui lòng nhập họ tên."),
  email: emailSchema,
  password: passwordSchema,
  roleId: idSchema,
  branchIds: z.array(idSchema).max(1, "Chỉ được chọn một chi nhánh."),
}).passthrough();

export const staffEditSchema = staffCreateSchema.omit({ password: true }).extend({
  userId: idSchema,
  password: z.union([z.literal(""), passwordSchema]).optional(),
});

export const branchSchema = z.object({
  name: z.string().trim().min(2),
  address: z.string().trim().min(5),
  phone: z.union([z.literal(""), vietnamPhoneSchema]).optional(),
  email: z.union([z.literal(""), emailSchema]).optional(),
}).passthrough();
