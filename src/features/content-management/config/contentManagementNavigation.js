export const CONTENT_MANAGEMENT_FEATURES = [
  { key: "overview", label: "Tổng quan" },
  { key: "products", label: "Sản phẩm", permission: "product.read" },
  { key: "categories", label: "Danh mục", permission: "category.read" },
  { key: "media", label: "Media website", permissions: ["banner.read", "video.read"] },
  { key: "sections", label: "Nội dung trang", permission: "page_section.read" },
];

export const CONTENT_MANAGEMENT_MODULE = {
  id: "client-content",
  label: "Nội dung client",
  basePath: "/admin/product-manager",
  features: CONTENT_MANAGEMENT_FEATURES,
};
