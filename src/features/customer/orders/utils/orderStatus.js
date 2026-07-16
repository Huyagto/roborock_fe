import { normalizeVietnameseText } from "@/shared/lib/textNormalization";
import { formatDate as formatSharedDate, formatVnd as formatSharedVnd } from "@/shared/lib/formatters";

export const STATUS_META = {
  PENDING_CONFIRMATION: { label: "Chờ xác nhận", tab: "processing", tone: "processing" },
  CONFIRMED: { label: "Đã xác nhận", tab: "processing", tone: "processing" },
  PREPARING: { label: "Đang chuẩn bị hàng", tab: "processing", tone: "processing" },
  READY_TO_SHIP: { label: "Sẵn sàng giao hàng", tab: "shipping", tone: "processing" },
  SHIPPING: { label: "Đang giao hàng", tab: "shipping", tone: "processing" },
  DELIVERED: { label: "Đã giao hàng", tab: "completed", tone: "completed" },
  CANCELLED: { label: "Đã hủy", tab: "cancelled", tone: "cancelled" },
};

export const PRODUCT_IMAGE_FALLBACK = "/icon.png";

export const STATUS_TABS = [
  { key: "all", label: "Tất cả" },
  { key: "processing", label: "Đang xử lý" },
  { key: "shipping", label: "Đang giao" },
  { key: "completed", label: "Đã giao" },
  { key: "cancelled", label: "Đã hủy" },
];

export function getStatusMeta(status) {
  return STATUS_META[status] || { label: status || "Chờ xác nhận", tab: "processing", tone: "processing" };
}

export const STATUS_BADGE_COLORS = {
  PENDING_CONFIRMATION: { background: "var(--state-info-bg, #f3f4f6)", color: "var(--state-info, #343538)" },
  CONFIRMED: { background: "var(--state-info-bg, #f3f4f6)", color: "var(--state-info, #343538)" },
  PREPARING: { background: "var(--state-warning-bg, #f7f3ea)", color: "var(--state-warning, #8a6a2f)" },
  READY_TO_SHIP: { background: "var(--state-warning-bg, #f7f3ea)", color: "var(--state-warning, #8a6a2f)" },
  SHIPPING: { background: "var(--state-warning-bg, #f7f3ea)", color: "var(--state-warning, #8a6a2f)" },
  DELIVERED: { background: "var(--state-success-bg, #eef4f1)", color: "var(--state-success, #2f6f57)" },
  CANCELLED: { background: "var(--state-error-bg, #fbefef)", color: "var(--state-error, #b44949)" },
};

export function getStatusBadgeColor(status) {
  return STATUS_BADGE_COLORS[status] || STATUS_BADGE_COLORS.PENDING_CONFIRMATION;
}

export const TRACKING_STEPS = [
  { key: "CONFIRMED", label: "Đơn hàng đã xác nhận", description: "Đơn hàng của bạn đã được kiểm tra và xác nhận." },
  { key: "PICKED_UP", label: "Đã lấy hàng", description: "Đơn vị vận chuyển đã nhận hàng từ kho." },
  { key: "IN_TRANSIT", label: "Đang trung chuyển", description: "Kiện hàng đang được điều phối đến khu vực của bạn." },
  { key: "AT_HUB", label: "Đã đến điểm trung chuyển", description: "Kiện hàng đã được nhập kho tại điểm phân loại." },
  { key: "SHIPPING", label: "Đang giao hàng", description: "Kiện hàng đang trên đường đến địa chỉ của bạn." },
  { key: "DELIVERED", label: "Đã giao hàng", description: "Kiện hàng đã được giao thành công." },
];

export function getTrackingStepIndex(status) {
  switch (status) {
    case "CONFIRMED":
    case "PREPARING":
      return 0;
    case "READY_TO_SHIP":
      return 1;
    case "SHIPPING":
      return 4;
    case "DELIVERED":
      return 5;
    default:
      return -1;
  }
}

export function getTrackingSubtitle(status) {
  switch (status) {
    case "SHIPPING":
      return "Đơn hàng của bạn đang trên đường giao đến.";
    case "DELIVERED":
      return "Đơn hàng của bạn đã được giao thành công.";
    case "CANCELLED":
      return "Đơn hàng này đã bị hủy.";
    default:
      return "Đơn hàng của bạn đang được xử lý.";
  }
}

export function formatVnd(value) {
  return formatSharedVnd(value);
}

export function formatOrderDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return formatSharedDate(date, { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function mapOrderToCard(order) {
  const items = Array.isArray(order?.items) ? order.items : [];
  const firstItem = items[0];
  const title = firstItem
    ? items.length > 1
      ? `${firstItem.product?.name || firstItem.name || "-"} và ${items.length - 1} sản phẩm khác`
      : firstItem.product?.name || firstItem.name || "-"
    : "Đơn hàng";

  return {
    id: order?.id,
    code: order?.code || order?.id,
    status: order?.status,
    title,
    image:
      firstItem?.product?.thumbnail ||
      firstItem?.product?.images?.[0]?.imageUrl ||
      firstItem?.product?.image ||
      firstItem?.product?.thumbnailUrl ||
      firstItem?.image ||
      PRODUCT_IMAGE_FALLBACK,
    createdAt: order?.createdAt,
    branchName: normalizeVietnameseText(order?.branch?.name || "-"),
    totalAmount: order?.totalAmount,
  };
}
