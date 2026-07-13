export const ONLINE_ORDER_STATUS_OPTIONS = [
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "PREPARING",
  "READY_TO_SHIP",
  "SHIPPING",
  "DELIVERED",
  "CANCELLED",
];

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
