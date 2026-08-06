export const ONLINE_ORDER_STATUS_OPTIONS = [
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "PREPARING",
  "READY_TO_SHIP",
  "SHIPPING",
  "DELIVERED",
  "DELIVERY_FAILED",
  "RETURNING_TO_WAREHOUSE",
  "RETURNED_TO_WAREHOUSE",
  "DEPOSIT_REVIEW",
  "CANCELLED",
];

const CUSTOMER_STATUS_LABELS = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Tạm ngưng",
  BANNED: "Đã khóa",
};

export function getCustomerStatusLabel(status) {
  return CUSTOMER_STATUS_LABELS[String(status || "").toUpperCase()] || status || "Chưa xác định";
}
export const SERVICE_TICKET_STATUS_OPTIONS = [
  "OPEN",
  "SERVICE_REVIEWING",
  "ESCALATED_TO_TECH",
  "TECH_REVIEWING",
  "WAITING_CUSTOMER",
  "RESOLVED",
  "CLOSED",
  "CANCELLED",
];

const ONLINE_PAYMENT_METHODS = new Set(["VNPAY", "MOMO"]);
const PAID_PAYMENT_STATUSES = new Set(["SUCCEEDED", "PARTIALLY_REFUNDED"]);
const ONLINE_ORDER_VAT_RATE = 0.1;

export function getOnlineOrderPaymentLabel(order) {
  const paymentMethod = String(order?.paymentMethod || "").toUpperCase();
  if (!ONLINE_PAYMENT_METHODS.has(paymentMethod)) return null;

  const paymentStatuses = (Array.isArray(order?.payments) ? order.payments : [])
    .filter((payment) => String(payment?.method || "").toUpperCase() === paymentMethod)
    .map((payment) => String(payment?.status || "").toUpperCase());

  if (paymentStatuses.some((status) => PAID_PAYMENT_STATUSES.has(status))) {
    return "Đã thanh toán";
  }
  if (paymentStatuses.includes("REFUNDED")) {
    return "Đã hoàn tiền";
  }
  return "Chưa thanh toán";
}

export function getOnlineOrderPricing(order) {
  const items = Array.isArray(order?.items) ? order.items : [];
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item?.price || 0) * Number(item?.quantity || 0),
    0,
  );
  const shippingFee = Number(order?.shippingFee || 0);
  const hasRecordedTotal = order?.totalAmount != null;
  const recordedTotal = Number(order?.totalAmount ?? 0);
  const explicitVat = order?.vat ?? order?.taxAmount;
  const recordedVat = Math.max(0, Math.round(recordedTotal - subtotal - shippingFee));
  const vat = explicitVat == null
    ? hasRecordedTotal
      ? recordedVat
      : Math.round(subtotal * ONLINE_ORDER_VAT_RATE)
    : Math.max(0, Number(explicitVat || 0));
  const total = hasRecordedTotal
    ? recordedTotal
    : subtotal + vat + shippingFee;

  return { subtotal, vat, shippingFee, total };
}

const SERVICE_TICKET_STATUS_LABELS = {
  OPEN: "Mới tiếp nhận",
  SERVICE_REVIEWING: "CSKH đang xử lý",
  ESCALATED_TO_TECH: "Đã chuyển kỹ thuật",
  TECH_REVIEWING: "Kỹ thuật đang xử lý",
  WAITING_CUSTOMER: "Chờ khách hàng",
  RESOLVED: "Đã xử lý",
  CLOSED: "Đã đóng",
  CANCELLED: "Đã hủy",
};

export function getServiceTicketStatusLabel(status) {
  return SERVICE_TICKET_STATUS_LABELS[String(status || "").toUpperCase()] || status || "Chưa xác định";
}

export function filterOrdersByLookup(orders, lookup, getCustomerLabel) {
  const normalizedLookup = String(lookup || "").trim().toLowerCase();
  if (!normalizedLookup) return orders;

  return orders.filter((order) => (
    String(order.id).toLowerCase().includes(normalizedLookup)
    || getCustomerLabel(order.customer).toLowerCase().includes(normalizedLookup)
  ));
}
