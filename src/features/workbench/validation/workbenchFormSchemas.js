import { z } from "zod";

import { emailSchema, idSchema, vietnamPhoneSchema } from "@/shared/validation/schemas";

const lineSchema = z.object({
  productId: idSchema,
  quantity: z.coerce.number().int().positive(),
}).passthrough();

export const serviceCustomerSchema = z.object({
  fullName: z.string().trim().min(2, "Vui lòng nhập tên khách hàng."),
  email: emailSchema,
  phone: z.union([z.literal(""), vietnamPhoneSchema]).optional(),
}).passthrough();

export const serviceTicketSchema = z.object({
  customerId: idSchema,
  productId: z.union([idSchema, z.literal("")]),
  orderItemId: z.union([idSchema, z.literal("")]),
  requestedQuantity: z.coerce.number().int().positive(),
  type: z.enum(["COMPLAINT", "RETURN", "EXCHANGE", "WARRANTY"]),
  componentType: z.enum(["MAIN_DEVICE", "BATTERY", "ACCESSORY"]),
  reason: z.string().trim().min(5, "Vui lòng nhập lý do chi tiết hơn."),
}).passthrough().superRefine((data, context) => {
  if (data.type === "COMPLAINT") return;
  if (!data.productId) context.addIssue({ code: "custom", path: ["productId"], message: "Vui lòng chọn sản phẩm." });
  if (!data.orderItemId) context.addIssue({ code: "custom", path: ["orderItemId"], message: "Vui lòng chọn sản phẩm trong đơn." });
});

export const techDiagnosticSchema = z.object({
  faultyProductId: idSchema,
  issue: z.string().trim().min(5),
  inspectionResult: z.string().trim().min(5),
}).passthrough();

export const warehouseTransferSchema = z.object({
  fromWarehouseId: idSchema,
  toWarehouseId: idSchema,
  items: z.array(lineSchema).min(1),
}).refine((data) => data.fromWarehouseId !== data.toWarehouseId, {
  message: "Kho đi và kho đến phải khác nhau.",
  path: ["toWarehouseId"],
});

export const warehouseImportSchema = z.object({ warehouseId: idSchema, items: z.array(lineSchema).min(1) }).passthrough();
export const stocktakingSchema = z.object({
  warehouseId: idSchema,
  items: z.array(z.object({ productId: idSchema, actualQuantity: z.coerce.number().int().nonnegative() })).min(1),
}).passthrough();
export const faultyProductSchema = z.object({
  warehouseId: idSchema,
  productId: idSchema,
  quantity: z.coerce.number().int().positive(),
  reason: z.string().trim().min(5),
}).passthrough();

export const posSaleItemSchema = z.object({
  productId: idSchema,
  quantity: z.coerce.number().int().min(1).max(99),
  price: z.coerce.number().nonnegative(),
});

export const posCartSchema = z.array(posSaleItemSchema).min(1, "Vui lòng chọn sản phẩm vào giỏ POS.");

export const posSaleSchema = z.object({
  branchId: idSchema,
  customerId: idSchema.optional(),
  paymentMethod: z.enum(["CASH", "CARD", "BANK_TRANSFER"]),
  markAsPaid: z.boolean(),
  note: z.string().trim().max(1000).optional(),
  items: posCartSchema,
});

export const posQuantitySchema = z.coerce.number().int().min(0).max(99);
export const posCashSchema = z.coerce.number().nonnegative();
