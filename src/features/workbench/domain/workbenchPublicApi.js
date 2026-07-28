export { normalizeWorkbenchData } from "@/features/workbench/lib/repairLegacyWorkbenchText";
export { normalizeVietnameseText } from "@/shared/lib/textNormalization";
export {
  getOnlineOrderStatusLabel,
  getPosOrderStatusLabel,
  getWarehousePickRequestStatusLabel,
} from "./statusLabels";
export {
  STAFF_BRANCH_ROLES,
  MANAGEABLE_STAFF_ROLE_NAMES,
  WORKBENCH_TABLE_PAGE_SIZE,
  POS_PRODUCT_PAGE_SIZE,
  POS_CART_STORAGE_PREFIX,
} from "./workbenchConstants";
export {
  createTransferLine,
  createImportLine,
  createStocktakingLine,
} from "@/features/workbench/sections/inventory/inventoryFormModel";
export {
  POS_PROMOTION_PRESETS,
  getProductSalePrice,
  getProductBasePrice,
  getPromotionLabel,
} from "@/features/workbench/sections/pos/posModel";
export {
  money,
  moneyInput,
  formatCountBadge,
  getCustomerLabel,
  getCustomerContact,
  getNotificationTitle,
  getNotificationBody,
  parseShippingAddress,
  dateTime,
} from "./workbenchPresentation";

export const isValidEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
export const isValidVietnamPhone = (value) =>
  /^(0|\+84)\d{8,10}$/.test(String(value || "").replace(/\s+/g, ""));

const labelOf = (map, value, fallback) =>
  map[String(value || "").toUpperCase()] || value || fallback;
export const getTicketTypeLabel = (value) =>
  labelOf(
    {
      GENERAL: "Yêu cầu chung",
      ORDER_SUPPORT: "Hỗ trợ đơn",
      PRODUCT_FAULT: "Lỗi sản phẩm",
      WARRANTY: "Bảo hành",
      FEEDBACK: "Phản hồi",
      COMPLAINT: "Khiếu nại",
      RETURN: "Trả hàng",
      EXCHANGE: "Đổi mới",
    },
    value,
    "Yêu cầu",
  );
export const getTechClassificationLabel = (value) =>
  labelOf(
    {
      USER_ERROR: "Lỗi người dùng",
      TECHNICAL_ERROR: "Lỗi kỹ thuật",
      MANUFACTURER_ERROR: "Lỗi nhà sản xuất",
    },
    value,
    "Chưa phân loại",
  );
export const getTechRecommendationLabel = (value) =>
  labelOf(
    {
      REPAIR: "Sửa",
      REPLACE: "Đổi",
      SEND_VENDOR: "Gửi NCC",
      WARRANTY_REJECTED: "Từ chối bảo hành",
    },
    value,
    "Chưa đề xuất",
  );
export const getUserStatusLabel = (value) =>
  labelOf(
    { ACTIVE: "Đang làm việc", INACTIVE: "Tạm ngưng", BANNED: "Đã khóa" },
    value,
    "Chưa rõ",
  );
