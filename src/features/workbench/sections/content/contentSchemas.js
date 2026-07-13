import { z } from "zod";

const optionalText = (max = 2000) => z.string().trim().max(max).optional().or(z.literal(""));
const optionalNumber = z.union([z.literal(""), z.coerce.number().finite()]);

export const contentProductSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên sản phẩm.").max(200),
  categoryId: z.coerce.number().int().positive("Vui lòng chọn danh mục."),
  priceOnline: z.coerce.number().nonnegative("Giá bán không hợp lệ."),
  pricePos: optionalNumber,
  warrantyMonths: z.coerce.number().int().min(0, "Thời hạn bảo hành không hợp lệ.").max(120),
  sortOrder: z.coerce.number().int(),
  displayStatus: z.string().min(1),
}).passthrough();

export const contentCategorySchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên danh mục.").max(150),
  sortOrder: z.coerce.number().int(),
  status: z.string().min(1),
}).passthrough();

export const productVariantSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên biến thể.").max(150),
  sku: z.string().trim().min(1, "Vui lòng nhập SKU.").max(100),
  price: z.coerce.number().nonnegative(),
  stock: z.coerce.number().int().nonnegative(),
}).passthrough();

export const pageSectionSchema = z.object({
  title: optionalText(200),
  description: optionalText(5000),
  ctaHref: optionalText(500),
  imageUrl: optionalText(2000),
  videoUrl: optionalText(2000),
  sortOrder: z.coerce.number().int(),
  status: z.string().min(1),
}).passthrough();

export const bannerSchema = z.object({
  pageKey: z.string().trim().min(1, "Vui lòng chọn trang hiển thị."),
  title: optionalText(200),
  ctaLink: optionalText(500),
  sortOrder: z.coerce.number().int(),
  status: z.string().min(1),
}).passthrough();

export const videoSchema = z.object({
  sectionKey: z.string().trim().min(1, "Vui lòng chọn section."),
  videoUrl: optionalText(2000),
  sortOrder: z.coerce.number().int(),
  status: z.string().min(1),
}).passthrough();
