export const CONTENT_MANAGEMENT_FEATURES = [
  { key: "overview", label: "Tong quan" },
  { key: "products", label: "San pham", permission: "product.read" },
  { key: "categories", label: "Danh muc", permission: "category.read" },
  { key: "media", label: "Media website", permissions: ["banner.read", "video.read"] },
  { key: "sections", label: "Noi dung trang", permission: "page_section.read" },
];

export const CONTENT_MANAGEMENT_MODULE = {
  id: "client-content",
  label: "Noi dung client",
  basePath: "/admin/product-manager",
  features: CONTENT_MANAGEMENT_FEATURES,
};
