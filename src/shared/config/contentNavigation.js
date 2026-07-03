export const CONTENT_FEATURES = [
  { key: "overview", label: "Tong quan" },
  { key: "products", label: "Sản phẩm", permission: "product.read", href: "/admin/product-manager?section=products" },
  { key: "hiddenProducts", label: "Sản phẩm ẩn", permission: "product.read", href: "/admin/product-manager?section=hiddenProducts" },
  { key: "categories", label: "Danh muc", permission: "category.read", href: "/admin/product-manager?section=catalog" },
  { key: "media", label: "Media website", permissions: ["banner.read", "video.read"], href: "/admin/product-manager?section=media" },
  { key: "sections", label: "Noi dung trang", permission: "page_section.read", href: "/admin/product-manager?section=sections" },
];

export const CONTENT_MODULE = {
  id: "client-content",
  label: "Noi dung client",
  basePath: "/admin/product-manager",
  features: CONTENT_FEATURES,
};
