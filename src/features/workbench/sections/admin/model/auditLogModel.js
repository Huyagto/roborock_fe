const AUDIT_FIELD_LABELS = {
  id: "ID",
  sku: "SKU",
  name: "Tên sản phẩm",
  slug: "Đường dẫn",
  badge: "Nhãn",
  brand: "Thương hiệu",
  price: "Giá",
  salePrice: "Giá khuyến mãi",
  stock: "Tồn kho",
  status: "Trạng thái",
  description: "Mô tả",
  categoryId: "Danh mục",
  supplierId: "Nhà cung cấp",
};

const AUDIT_HIDDEN_KEYS = new Set([
  "createdAt",
  "updatedAt",
  "deletedAt",
  "images",
  "videos",
  "productImages",
  "category",
  "supplier",
]);

function safeStringify(value) {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

export function formatAuditPrimitive(value) {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (Array.isArray(value)) return `${value.length} mục`;
  if (typeof value === "object") return "Dữ liệu phức tạp";
  return String(value);
}

export function getAuditChanges(oldValue, newValue) {
  const oldData = oldValue && typeof oldValue === "object" ? oldValue : {};
  const newData = newValue && typeof newValue === "object" ? newValue : {};
  const keys = new Set([...Object.keys(oldData), ...Object.keys(newData)]);

  return Array.from(keys)
    .filter((key) => !AUDIT_HIDDEN_KEYS.has(key))
    .map((key) => ({
      key,
      label: AUDIT_FIELD_LABELS[key] || key,
      oldValue: oldData[key],
      newValue: newData[key],
    }))
    .filter((item) => safeStringify(item.oldValue) !== safeStringify(item.newValue));
}
