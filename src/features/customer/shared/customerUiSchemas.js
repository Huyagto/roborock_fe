import { z } from "zod";

import { emailSchema, idSchema } from "@/shared/validation/schemas";

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên."),
  email: emailSchema,
  comment: z.string().trim().min(10, "Bình luận phải có ít nhất 10 ký tự.").max(2000),
});

export const searchFormSchema = z.object({
  query: z.string().trim().min(2, "Vui lòng nhập ít nhất 2 ký tự.").max(100),
});

export const assistantMessageSchema = z.object({
  content: z.string().trim().min(1, "Vui lòng nhập nội dung.").max(2000),
});

export const supportFormSchema = z.object({
  type: z.string().trim().min(1),
  subject: z.string().trim().min(3, "Vui lòng nhập tiêu đề yêu cầu.").max(200),
  message: z.string().trim().min(10, "Vui lòng mô tả chi tiết vấn đề.").max(5000),
  orderId: z.union([idSchema, z.literal("")]).optional(),
  productId: z.union([idSchema, z.literal("")]).optional(),
  technical: z.boolean(),
}).superRefine((data, context) => {
  if (data.technical && !data.orderId) context.addIssue({ code: "custom", path: ["orderId"], message: "Vui lòng chọn đơn hàng đã mua." });
  if (data.technical && !data.productId) context.addIssue({ code: "custom", path: ["productId"], message: "Vui lòng chọn sản phẩm cần hỗ trợ." });
});
