import { z } from "zod";

import { emailSchema, otpSchema, passwordSchema, vietnamPhoneSchema } from "@/shared/validation/schemas";

export const authUserSchema = z.object({
  id: z.union([z.string(), z.number()]).optional(),
  email: emailSchema.optional(),
  fullName: z.string().optional(),
  role: z.unknown().optional(),
  permissions: z.array(z.unknown()).optional(),
}).passthrough();

export const loginSchema = z.object({ email: emailSchema, password: passwordSchema });
export const registerRequestSchema = z.object({
  fullName: z.string().trim().min(2),
  email: emailSchema,
  phone: vietnamPhoneSchema,
  password: passwordSchema,
  otpCode: otpSchema,
});

export const registrationOtpRequestSchema = z.object({ email: emailSchema, phone: vietnamPhoneSchema });

export const registerSchema = loginSchema.extend({
  fullName: z.string().trim().min(2, "Vui lòng nhập họ tên."),
  phone: vietnamPhoneSchema,
  confirmPassword: passwordSchema,
}).refine((data) => data.password === data.confirmPassword, {
  path: ["confirmPassword"],
  message: "Mật khẩu xác nhận chưa khớp.",
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordRequestSchema = z.object({
  email: emailSchema,
  code: otpSchema,
  newPassword: passwordSchema,
});

export const resetPasswordSchema = resetPasswordRequestSchema.extend({
  confirmPassword: passwordSchema,
}).refine((data) => data.newPassword === data.confirmPassword, {
  path: ["confirmPassword"],
  message: "Mật khẩu xác nhận chưa khớp.",
});

export const forgotPasswordRequestSchema = forgotPasswordSchema;
