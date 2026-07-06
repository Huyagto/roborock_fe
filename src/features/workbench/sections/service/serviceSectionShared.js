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

export function filterOrdersByLookup(orders, lookup, getCustomerLabel) {
  const normalizedLookup = String(lookup || "").trim().toLowerCase();
  if (!normalizedLookup) return orders;

  return orders.filter((order) => (
    String(order.id).toLowerCase().includes(normalizedLookup)
    || getCustomerLabel(order.customer).toLowerCase().includes(normalizedLookup)
  ));
}
