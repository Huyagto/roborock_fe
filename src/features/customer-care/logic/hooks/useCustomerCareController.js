import { useCallback, useEffect, useMemo } from "react";
import {
  customerCareGateway,
} from "@/features/customer-care/logic/api/customerCareGateway";
import {
  getFilteredCustomers,
  getFilteredOnlineOrders,
  getSelectedOnlineOrder,
  getSelectedOnlineOrderHistory,
} from "@/features/customer-care/logic/model/customerCareSelectors";
import useCustomerCareActions from "./useCustomerCareActions";

export default function useCustomerCareController({
  branches,
  can,
  canUseServiceViews,
  canUseSupervisorViews,
  customerForm,
  customerSearch,
  customers,
  customerTickets,
  getTicketTypeLabel,
  myPosOrders,
  onlineOrders,
  onlineOrderSearch,
  onlineOrderStatusFilter,
  parseShippingAddress,
  selectedOnlineOrderId,
  selectedOrder,
  serviceOrderForm,
  setActiveSection,
  setCustomerForm,
  setCustomers,
  setCustomerTickets,
  setError,
  setLoading,
  setLoadingCustomerHistory,
  setMessage,
  setOnlineOrders,
  setSelectedCustomerHistory,
  setSelectedCustomerId,
  setSelectedOnlineOrderId,
  setServiceOrderForm,
  setTicketForm,
  ticketForm,
  ticketStatusFilter,
}) {
  const filteredCustomers = useMemo(
    () => getFilteredCustomers({ customerSearch, customers }),
    [customerSearch, customers],
  );
  const filteredOnlineOrders = useMemo(
    () => getFilteredOnlineOrders({ onlineOrderSearch, onlineOrderStatusFilter, onlineOrders }),
    [onlineOrderSearch, onlineOrderStatusFilter, onlineOrders],
  );
  const selectedOnlineOrder = useMemo(
    () => getSelectedOnlineOrder({ filteredOnlineOrders, onlineOrders, selectedOnlineOrderId }),
    [filteredOnlineOrders, onlineOrders, selectedOnlineOrderId],
  );
  const filteredServiceTickets = useMemo(
    () => customerTickets.filter((ticket) => !ticketStatusFilter || ticket.status === ticketStatusFilter),
    [customerTickets, ticketStatusFilter],
  );
  const selectedOnlineOrderHistory = useMemo(
    () => getSelectedOnlineOrderHistory({ filteredServiceTickets, selectedOnlineOrder }),
    [filteredServiceTickets, selectedOnlineOrder],
  );

  const loadCustomerHistory = useCallback(async (customerId) => {
    if (!customerId) {
      setSelectedCustomerHistory(null);
      return null;
    }
    setLoadingCustomerHistory(true);
    try {
      const data = await customerCareGateway.getCustomerHistory(customerId);
      setSelectedCustomerHistory(data || null);
      return data || null;
    } catch (error) {
      setSelectedCustomerHistory(null);
      setError(error.message || "Không tải được lịch sử đơn POS của khách hàng.");
      return null;
    } finally {
      setLoadingCustomerHistory(false);
    }
  }, [setError, setLoadingCustomerHistory, setSelectedCustomerHistory]);

  const syncServiceOrderForm = useCallback((order) => {
    if (!order) return;
    const shipping = parseShippingAddress(order.shippingAddress);
    setSelectedOnlineOrderId(String(order.id));
    setServiceOrderForm({
      customerName: shipping.name || order.customer?.fullName || "",
      customerPhone: shipping.phone || order.customer?.phone || "",
      customerEmail: shipping.email || order.customer?.email || "",
      shippingAddressLine: shipping.address || "",
      note: order.note || "",
      branchId: String(order.branch?.id || branches[0]?.id || ""),
      trackingNumber: order.trackingNumber || "",
    });
    setTicketForm((current) => ({ ...current, orderId: String(order.id) }));
  }, [branches, parseShippingAddress, setSelectedOnlineOrderId, setServiceOrderForm, setTicketForm]);

  useEffect(() => {
    if (!selectedOnlineOrderId && filteredOnlineOrders.length) {
      window.setTimeout(() => syncServiceOrderForm(filteredOnlineOrders[0]), 0);
    }
  }, [filteredOnlineOrders, selectedOnlineOrderId, syncServiceOrderForm]);

  const actions = useCustomerCareActions({
    can, canUseServiceViews, canUseSupervisorViews, customerForm, customers, getTicketTypeLabel,
    myPosOrders, onlineOrders, parseShippingAddress, selectedOnlineOrder, selectedOrder,
    serviceOrderForm, setCustomerForm, setCustomers, setCustomerTickets, setError,
    setLoading, setMessage, setOnlineOrders, setSelectedCustomerId, setSelectedOnlineOrderId,
    setTicketForm, syncServiceOrderForm, ticketForm, setActiveSection,
  });

  return {
    filteredCustomers,
    filteredOnlineOrders,
    filteredServiceTickets,
    loadCustomerHistory,
    selectedOnlineOrder,
    selectedOnlineOrderHistory,
    syncServiceOrderForm,
    ...actions,
  };
}
