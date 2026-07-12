import { z } from "zod";

export const nonEmptyStringSchema = z.string().trim().min(1);
export const idSchema = z.coerce.number().int().positive();
export const emailSchema = z.string().trim().email("Email không hợp lệ.");
export const vietnamPhoneSchema = z.string().trim().regex(/^0\d{9}$/, "Số điện thoại phải gồm đúng 10 chữ số.");
export const passwordSchema = z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự.");
export const otpSchema = z.string().regex(/^\d{6}$/, "Mã xác nhận phải gồm đúng 6 chữ số.");

export const queryValueSchema = z.union([
  z.string(),
  z.number().finite(),
  z.boolean(),
  z.array(z.union([z.string(), z.number().finite(), z.boolean()])),
  z.null(),
  z.undefined(),
]);
export const querySchema = z.record(z.string(), queryValueSchema);
export const jsonBodySchema = z.record(z.string(), z.unknown());

export const mediaFileSchema = z.custom(
  (value) => typeof File !== "undefined" && value instanceof File,
  "Tệp không hợp lệ.",
).refine((file) => file.size <= 20 * 1024 * 1024, "Mỗi tệp không được vượt quá 20 MB.")
  .refine((file) => /^(image|video)\//.test(file.type), "Chỉ chấp nhận tệp ảnh hoặc video.");
export const mediaFilesSchema = z.array(mediaFileSchema).max(5, "Chỉ được tải tối đa 5 tệp.");

export const apiEnvelopeSchema = z.object({
  success: z.boolean().optional(),
  data: z.unknown().optional(),
  message: z.string().optional(),
  error: z.object({
    code: z.string().optional(),
    message: z.string().optional(),
    details: z.unknown().optional(),
  }).passthrough().optional(),
}).passthrough();

// Backend verification needed: legacy endpoints may return either an envelope or raw JSON.
export const apiPayloadSchema = z.union([
  apiEnvelopeSchema,
  z.array(z.unknown()),
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
]);
