import { z } from "zod";

import { emailSchema, idSchema, vietnamPhoneSchema } from "@/shared/validation/schemas";

export const checkoutShippingSchema = z.object({
  name: z.string().trim().min(2, "Tên người nhận cần ít nhất 2 ký tự."),
  phone: vietnamPhoneSchema,
  email: z.union([z.literal(""), emailSchema]).optional(),
  addressLine: z.string().trim().min(1, "Vui lòng nhập số nhà, tên đường."),
  provinceId: z.union([z.string().min(1), z.number()]),
  wardCode: z.union([z.string().min(1), z.number()]),
  address: z.string().trim().min(5, "Địa chỉ giao hàng cần ít nhất 5 ký tự.").max(255),
}).passthrough();

export const checkoutSubmissionSchema = z.object({
  shipping: checkoutShippingSchema,
  paymentMethod: z.enum(["COD", "ZALOPAY", "VNPAY"]),
  codDepositProvider: z.enum(["ZALOPAY", "VNPAY"]).optional(),
  branchId: idSchema,
  items: z.array(z.object({
    productId: idSchema,
    quantity: z.coerce.number().int().min(1).max(99),
  })).min(1, "Giỏ hàng đang trống."),
}).superRefine((payload, context) => {
  if (payload.paymentMethod === "COD" && !payload.codDepositProvider) {
    context.addIssue({ code: "custom", path: ["codDepositProvider"], message: "Vui lòng chọn cổng thanh toán tiền cọc." });
  }
});
