import { useState } from "react";

export default function useCustomerCareUiState() {
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedCustomerHistory, setSelectedCustomerHistory] = useState(null);
  const [loadingCustomerHistory, setLoadingCustomerHistory] = useState(false);
  const [selectedOnlineOrderId, setSelectedOnlineOrderId] = useState("");
  const [onlineOrderSearch, setOnlineOrderSearch] = useState("");
  const [onlineOrderStatusFilter, setOnlineOrderStatusFilter] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [ticketStatusFilter, setTicketStatusFilter] = useState("");
  return {
    selectedCustomerId, setSelectedCustomerId, selectedCustomerHistory, setSelectedCustomerHistory,
    loadingCustomerHistory, setLoadingCustomerHistory, selectedOnlineOrderId, setSelectedOnlineOrderId,
    onlineOrderSearch, setOnlineOrderSearch, onlineOrderStatusFilter, setOnlineOrderStatusFilter,
    customerSearch, setCustomerSearch, ticketStatusFilter, setTicketStatusFilter,
  };
}
