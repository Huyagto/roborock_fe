import { z } from "zod";

import { idSchema } from "@/shared/validation/schemas";

export const techDiagnosticSchema = z.object({
  faultyProductId: idSchema,
  issue: z.string().trim().min(5),
  inspectionResult: z.string().trim().min(5),
}).passthrough();
