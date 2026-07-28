import { z } from "zod";

import {
  emailSchema,
  idSchema,
  vietnamPhoneSchema,
} from "@/shared/validation/schemas";

export const customerCareCustomerSchema = z.object({
  fullName: z.string().trim().min(
    2,
    "Vui lòng nhập tên khách hàng.",
  ),
  email: emailSchema,
  phone: z.union([
    z.literal(""),
    vietnamPhoneSchema,
  ]).optional(),
}).passthrough();

export const customerCareTicketSchema = z.object({
  customerId: idSchema,
  productId: z.union([idSchema, z.literal("")]),
  orderItemId: z.union([idSchema, z.literal("")]),
  requestedQuantity: z.coerce.number().int().positive(),
  type: z.enum([
    "COMPLAINT",
    "RETURN",
    "EXCHANGE",
    "WARRANTY",
  ]),
  componentType: z.enum([
    "MAIN_DEVICE",
    "BATTERY",
    "ACCESSORY",
  ]),
  reason: z.string().trim().min(
    5,
    "Vui lòng nhập lý do chi tiết hơn.",
  ),
}).passthrough().superRefine((data, context) => {
  if (data.type === "COMPLAINT") return;
  if (!data.productId) {
    context.addIssue({
      code: "custom",
      path: ["productId"],
      message: "Vui lòng chọn sản phẩm.",
    });
  }
  if (!data.orderItemId) {
    context.addIssue({
      code: "custom",
      path: ["orderItemId"],
      message: "Vui lòng chọn sản phẩm trong đơn.",
    });
  }
});
