export { getOnlineOrderStatusLabel, getPosOrderStatusLabel, getWarehousePickRequestStatusLabel } from "@/features/workbench/domain/statusLabels";

export const STAFF_BRANCH_ROLES = new Set(["POS_STAFF", "CUSTOMER_SERVICE_STAFF", "WAREHOUSE_STAFF", "TECHNICAL_STAFF", "STORE_SUPERVISOR"]);
export const MANAGEABLE_STAFF_ROLE_NAMES = new Set(["POS_STAFF", "CUSTOMER_SERVICE_STAFF", "WAREHOUSE_STAFF", "TECHNICAL_STAFF", "STORE_SUPERVISOR"]);
export const WORKBENCH_TABLE_PAGE_SIZE = 10;
export const POS_PRODUCT_PAGE_SIZE = 6;
export const POS_CART_STORAGE_PREFIX = "roborock_pos_cart";
const EXACT_VIETNAMESE_REPLACEMENTS = new Map([
  ["Chi Nhánh B?n Ngh?", "Chi Nhánh Bến Nghé"],
  ["Chi Nhánh T?n H?ng", "Chi Nhánh Tân Hưng"],
  ["Chi Nh?nh B?n Ngh?", "Chi Nhánh Bến Nghé"],
  ["Chi Nh?nh T?n H?ng", "Chi Nhánh Tân Hưng"],
  ["Kho Chi Nhánh B?n Ngh?", "Kho Chi Nhánh Bến Nghé"],
  ["Kho Chi Nhánh T?n H?ng", "Kho Chi Nhánh Tân Hưng"],
  ["Kho Chi Nh?nh B?n Ngh?", "Kho Chi Nhánh Bến Nghé"],
  ["Kho Chi Nh?nh T?n H?ng", "Kho Chi Nhánh Tân Hưng"],
]);
const PARTIAL_VIETNAMESE_REPLACEMENTS = [
  ["Chi Nh?nh", "Chi Nhánh"],
  ["Kho Chi Nh?nh", "Kho Chi Nhánh"],
  ["B?n Ngh?", "Bến Nghé"],
  ["T?n H?ng", "Tân Hưng"],
  ["Ph??ng", "Phường"],
  ["Th?nh ph?", "Thành phố"],
  ["H? Ch? Minh", "Hồ Chí Minh"],
];
export const createTransferLine = (productId = "") => ({ productId: String(productId || ""), quantity: "1" });
export const createImportLine = (productId = "") => ({ productId: String(productId || ""), quantity: "1", importPrice: "" });
export const createStocktakingLine = (productId = "", systemQuantity = "0") => ({
  productId: String(productId || ""),
  systemQuantity: String(systemQuantity || "0"),
  actualQuantity: "0",
});

export const POS_PROMOTION_PRESETS = {
  POS10: { code: "POS10", label: "Giảm 10%", type: "percent", value: 10, description: "Áp dụng cho đơn tại quầy từ 2 sản phẩm." },
  MEMBER5: { code: "MEMBER5", label: "Ưu đãi khách thành viên", type: "percent", value: 5, description: "Giảm nhẹ cho khách đã có hồ sơ." },
  SAVE50: { code: "SAVE50", label: "Trừ 50.000đ", type: "fixed", value: 50000, description: "Dùng cho đơn từ 1.000.000đ." },
};

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

export function isValidVietnamPhone(value) {
  return /^(0|\+84)\d{8,10}$/.test(String(value || "").replace(/\s+/g, ""));
}

export function money(value) {
  return new Intl.NumberFormat("vi-VN").format(Number(value || 0));
}

export function moneyInput(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits ? money(digits) : "";
}

export function formatCountBadge(value) {
  const count = Number(value || 0);
  if (!count) return "";
  return count > 99 ? "99+" : String(count);
}

export function getProductSalePrice(product) {
  return Number(product?.pricePos || product?.priceOnline || product?.price || 0);
}

export function getProductBasePrice(product) {
  const candidates = [
    product?.priceOnline,
    product?.originalPrice,
    product?.listPrice,
    product?.price,
    product?.pricePos,
  ]
    .map((value) => Number(value || 0))
    .filter(Boolean);

  return candidates.length ? Math.max(...candidates) : getProductSalePrice(product);
}

export function getPromotionLabel(product) {
  return product?.promotionName || product?.promotionLabel || product?.campaignName || "";
}

export function getCustomerLabel(customer) {
  return customer?.fullName || customer?.name || customer?.email || customer?.phone || "Khách lẻ";
}

export function getCustomerContact(customer) {
  return [customer?.phone, customer?.email].filter(Boolean).join(" • ") || "Chưa có thông tin liên hệ";
}

export function getNotificationTitle(item) {
  return item?.title || item?.subject || item?.message || "Thông báo nội bộ";
}

export function getNotificationBody(item) {
  return item?.body || item?.content || item?.description || item?.message || "";
}

export function getTicketTypeLabel(type) {
  switch (String(type || "").toUpperCase()) {
    case "RETURN":
      return "Đổi trả";
    case "WARRANTY":
      return "Bảo hành";
    case "ORDER_SUPPORT":
      return "Hỗ trợ đơn";
    default:
      return type || "Yêu cầu";
  }
}

export function getTechClassificationLabel(value) {
  switch (String(value || "").toUpperCase()) {
    case "USER_ERROR":
      return "Lỗi người dùng";
    case "TECHNICAL_ERROR":
      return "Lỗi kỹ thuật";
    case "MANUFACTURER_ERROR":
      return "Lỗi nhà sản xuất";
    default:
      return value || "Chưa phân loại";
  }
}

export function getTechRecommendationLabel(value) {
  switch (String(value || "").toUpperCase()) {
    case "REPAIR":
      return "Sửa";
    case "REPLACE":
      return "Đổi";
    case "SEND_VENDOR":
      return "Gửi NCC";
    case "WARRANTY_REJECTED":
      return "Từ chối bảo hành";
    default:
      return value || "Chưa đề xuất";
  }
}

export function getUserStatusLabel(value) {
  switch (String(value || "").toUpperCase()) {
    case "ACTIVE":
      return "Đang làm việc";
    case "INACTIVE":
      return "Tạm ngưng";
    case "BANNED":
      return "Đã khóa";
    default:
      return value || "Chưa rõ";
  }
}

export function parseShippingAddress(value) {
  const [name = "", phone = "", email = "", ...rest] = String(value || "")
    .split("|")
    .map((part) => part.trim());

  return {
    name,
    phone,
    email,
    address: rest.join(" | "),
  };
}

export function dateTime(value) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function normalizeVietnameseText(value) {
  if (!value || typeof value !== "string") return value;
  if (!/(Ã.|Â.|Ä.|Å.|Æ.|á»|áº|â€|â€“|â€”|�)/.test(value)) return value;

  try {
    const bytes = Uint8Array.from(value, (char) => char.charCodeAt(0));
    const decoded = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    return decoded || value;
  } catch {
    return value;
  }
}

function repairKnownVietnameseText(value) {
  if (!value || typeof value !== "string") return value;

  return value
    .replaceAll("Chi Nhánh B?n Ngh?", "Chi Nhánh Bến Nghé")
    .replaceAll("Chi Nhánh T?n H?ng", "Chi Nhánh Tân Hưng")
    .replaceAll("Chi Nh?nh B?n Ngh?", "Chi Nhánh Bến Nghé")
    .replaceAll("Chi Nh?nh T?n H?ng", "Chi Nhánh Tân Hưng")
    .replaceAll("Kho Chi Nhánh B?n Ngh?", "Kho Chi Nhánh Bến Nghé")
    .replaceAll("Kho Chi Nhánh T?n H?ng", "Kho Chi Nhánh Tân Hưng")
    .replaceAll("Kho Chi Nh?nh B?n Ngh?", "Kho Chi Nhánh Bến Nghé")
    .replaceAll("Kho Chi Nh?nh T?n H?ng", "Kho Chi Nhánh Tân Hưng")
    .replaceAll("B?n Ngh?", "Bến Nghé")
    .replaceAll("T?n H?ng", "Tân Hưng");
}

export function normalizeWorkbenchData(value) {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeWorkbenchData(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, normalizeWorkbenchData(item)]),
    );
  }

  return repairKnownVietnameseText(normalizeVietnameseText(value));
}
