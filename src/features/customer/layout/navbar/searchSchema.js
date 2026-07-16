import { z } from "zod";

export const searchFormSchema = z.object({
  query: z.string().trim().min(2, "Vui lòng nhập ít nhất 2 ký tự.").max(100),
});
