import { z } from "zod";
import { emailSchema } from "@/shared/validation/schemas";

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên."),
  email: emailSchema,
  comment: z.string().trim().min(10, "Bình luận phải có ít nhất 10 ký tự.").max(2000),
});
