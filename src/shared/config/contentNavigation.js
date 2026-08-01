export const CONTENT_FEATURES = [
  { key: "overview", label: "Tổng quan" },
  { key: "products", label: "Sản phẩm", permission: "product.read", href: "/admin/product-manager?section=products" },
  { key: "hiddenProducts", label: "Sản phẩm ẩn", permission: "product.read", href: "/admin/product-manager?section=hiddenProducts" },
  { key: "categories", label: "Danh mục", permission: "category.read", href: "/admin/product-manager?section=catalog" },
  { key: "sections", label: "Nội dung trang", permission: "page_section.read", href: "/admin/product-manager?section=sections" },
];

export const CONTENT_MODULE = {
  id: "client-content",
  label: "Nội dung trang khách hàng",
  basePath: "/admin/product-manager",
  features: CONTENT_FEATURES,
};
