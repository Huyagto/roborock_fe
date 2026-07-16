import { z } from "zod";

export const assistantMessageSchema = z.object({
  content: z.string().trim().min(1, "Vui lòng nhập nội dung.").max(2000),
});
