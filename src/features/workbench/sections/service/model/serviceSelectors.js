import { getCustomerLabel } from "@/features/workbench/domain/workbenchPublicApi";

export function getFilteredCustomers({ customerSearch, customers }) {
  const query = customerSearch.trim().toLowerCase();
  if (!query) return customers;
  return customers.filter((customer) => (
    getCustomerLabel(customer).toLowerCase().includes(query)
    || String(customer.phone || "").toLowerCase().includes(query)
    || String(customer.email || "").toLowerCase().includes(query)
  ));
}

export function getFilteredOnlineOrders({ onlineOrderSearch, onlineOrderStatusFilter, onlineOrders }) {
  const query = onlineOrderSearch.trim().toLowerCase();
  return onlineOrders.filter((order) => {
    if (onlineOrderStatusFilter && order.status !== onlineOrderStatusFilter) return false;
    if (!query) return true;
    const customerName = getCustomerLabel(order.customer).toLowerCase();
    const customerPhone = String(order.customer?.phone || "").toLowerCase();
    const shippingAddress = String(order.shippingAddress || "").toLowerCase();
    return (
      String(order.id).includes(query)
      || customerName.includes(query)
      || customerPhone.includes(query)
      || shippingAddress.includes(query)
      || (order.items || []).some((item) => item.product?.name?.toLowerCase().includes(query) || item.product?.sku?.toLowerCase().includes(query))
    );
  });
}

export function getSelectedOnlineOrder({ filteredOnlineOrders, onlineOrders, selectedOnlineOrderId }) {
  return filteredOnlineOrders.find((item) => String(item.id) === String(selectedOnlineOrderId))
    || onlineOrders.find((item) => String(item.id) === String(selectedOnlineOrderId))
    || filteredOnlineOrders[0]
    || null;
}

export function getSelectedOnlineOrderHistory({ filteredServiceTickets, selectedOnlineOrder }) {
  if (!selectedOnlineOrder) return [];
  return filteredServiceTickets.filter((ticket) => (
    String(ticket.order?.id || ticket.orderId || "") === String(selectedOnlineOrder.id)
    || String(ticket.customer?.id || ticket.customerId || "") === String(selectedOnlineOrder.customer?.id || "")
  ));
}
