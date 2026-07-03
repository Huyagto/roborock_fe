export const STATUS_META = {
  PENDING_CONFIRMATION: { label: "Đang xử lý", tab: "processing", tone: "processing" },
  CONFIRMED: { label: "Đang xử lý", tab: "processing", tone: "processing" },
  PREPARING: { label: "Đang chuẩn bị hàng", tab: "processing", tone: "processing" },
  READY_TO_SHIP: { label: "Sẵn sàng giao hàng", tab: "shipping", tone: "processing" },
  SHIPPING: { label: "Đang giao hàng", tab: "shipping", tone: "processing" },
  DELIVERED: { label: "Đã hoàn thành", tab: "completed", tone: "completed" },
  CANCELLED: { label: "Đã hủy", tab: "cancelled", tone: "cancelled" },
};

export const PRODUCT_IMAGE_FALLBACK = "/icon.png";

export const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "processing", label: "Processing" },
  { key: "shipping", label: "Shipping" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export function getStatusMeta(status) {
  return STATUS_META[status] || { label: status || "Đang xử lý", tab: "processing", tone: "processing" };
}

export const STATUS_BADGE_COLORS = {
  PENDING_CONFIRMATION: { background: "#E0F2FE", color: "#0369A1" },
  CONFIRMED: { background: "#E0F2FE", color: "#0369A1" },
  PREPARING: { background: "#4ADE80", color: "#FFFFFF" },
  READY_TO_SHIP: { background: "#60A5FA", color: "#FFFFFF" },
  SHIPPING: { background: "#60A5FA", color: "#FFFFFF" },
  DELIVERED: { background: "#111827", color: "#FFFFFF" },
  CANCELLED: { background: "#FEE2E2", color: "#DC2626" },
};

export function getStatusBadgeColor(status) {
  return STATUS_BADGE_COLORS[status] || STATUS_BADGE_COLORS.PENDING_CONFIRMATION;
}

export const TRACKING_STEPS = [
  { key: "CONFIRMED", label: "Đơn hàng đã xác nhận", description: "Đơn hàng của bạn đã được kiểm tra và đóng gói." },
  { key: "PICKED_UP", label: "Đã lấy hàng thành công", description: "Đơn vị vận chuyển đã nhận hàng từ kho." },
  { key: "IN_TRANSIT", label: "Đang vận chuyển liên tỉnh", description: "Kiện hàng đang được chuyển đến khu vực của bạn." },
  { key: "AT_HUB", label: "Đã đến bưu cục", description: "Kiện hàng đã được nhập kho tại bưu cục phân loại." },
  { key: "SHIPPING", label: "Đang giao hàng", description: "Kiện hàng đã rời kho và đang trên đường đến địa chỉ của bạn." },
  { key: "DELIVERED", label: "Đã giao hàng thành công", description: "Kiện hàng đã được giao đến bạn." },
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
      return "Đơn hàng của bạn đang trên đường vận chuyển.";
    case "DELIVERED":
      return "Đơn hàng của bạn đã được giao thành công.";
    case "CANCELLED":
      return "Đơn hàng này đã bị hủy.";
    default:
      return "Đơn hàng của bạn đang được xử lý.";
  }
}

export function formatVnd(value) {
  return `${Number(value || 0).toLocaleString("vi-VN")}đ`;
}

export function formatOrderDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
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
    branchName: order?.branch?.name || "-",
    totalAmount: order?.totalAmount,
  };
}
