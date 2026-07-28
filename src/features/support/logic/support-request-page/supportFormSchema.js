import { z } from "zod";
import { idSchema } from "@/shared/validation/schemas";

export const supportFormSchema = z.object({
  type: z.string().trim().min(1),
  subject: z.string().trim().min(3, "Vui lòng nhập tiêu đề yêu cầu.").max(200),
  message: z.string().trim().min(10, "Vui lòng mô tả chi tiết vấn đề.").max(5000),
  orderId: z.union([idSchema, z.literal("")]).optional(),
  productId: z.union([idSchema, z.literal("")]).optional(),
  technical: z.boolean(),
}).superRefine((data, context) => {
  if (data.technical && !data.orderId) {
    context.addIssue({ code: "custom", path: ["orderId"], message: "Vui lòng chọn đơn hàng đã mua." });
  }
  if (data.technical && !data.productId) {
    context.addIssue({ code: "custom", path: ["productId"], message: "Vui lòng chọn sản phẩm cần hỗ trợ." });
  }
});
