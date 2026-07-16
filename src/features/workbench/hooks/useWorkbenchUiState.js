import { useEffect, useMemo, useState } from "react";
import { POS_CART_STORAGE_PREFIX } from "@/features/workbench/utils/workbenchShared";

export default function useWorkbenchUiState({ canCreatePosSale, user }) {
  const [auditLogPage, setAuditLogPage] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [posCart, setPosCart] = useState([]);
  const [posCartHydrated, setPosCartHydrated] = useState(false);
  const [posSearch, setPosSearch] = useState("");
  const [posCategory, setPosCategory] = useState("all");
  const [posPage, setPosPage] = useState(1);
  const [cashReceived, setCashReceived] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedCustomerHistory, setSelectedCustomerHistory] = useState(null);
  const [loadingCustomerHistory, setLoadingCustomerHistory] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [selectedOnlineOrderId, setSelectedOnlineOrderId] = useState("");
  const [selectedTechTicketId, setSelectedTechTicketId] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [onlineOrderSearch, setOnlineOrderSearch] = useState("");
  const [onlineOrderStatusFilter, setOnlineOrderStatusFilter] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [ticketStatusFilter, setTicketStatusFilter] = useState("");
  const [lastInvoiceOrderId, setLastInvoiceOrderId] = useState("");
  const [branchReportNote, setBranchReportNote] = useState("");
  const posCartStorageKey = useMemo(
    () => `${POS_CART_STORAGE_PREFIX}:${user?.id || user?.email || "guest"}`,
    [user?.email, user?.id],
  );

  useEffect(() => {
    if (!canCreatePosSale) return;
    const timer = window.setTimeout(() => {
      setPosCartHydrated(false);
      try {
        const stored = window.localStorage.getItem(posCartStorageKey);
        setPosCart(stored ? JSON.parse(stored) : []);
      } catch {
        setPosCart([]);
      } finally {
        setPosCartHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [canCreatePosSale, posCartStorageKey]);

  useEffect(() => {
    if (!canCreatePosSale || !posCartHydrated) return;
    if (posCart.length) window.localStorage.setItem(posCartStorageKey, JSON.stringify(posCart));
    else window.localStorage.removeItem(posCartStorageKey);
  }, [canCreatePosSale, posCart, posCartHydrated, posCartStorageKey]);

  useEffect(() => {
    if (!message) return undefined;

    const timer = window.setTimeout(() => {
      setMessage("");
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [message]);

  return {
    auditLogPage, setAuditLogPage, message, setMessage, error, setError, loading, setLoading,
    initialLoading, setInitialLoading,
    posCart, setPosCart, posSearch, setPosSearch, posCategory, setPosCategory, posPage, setPosPage,
    cashReceived, setCashReceived, promoCode, setPromoCode, promoInput, setPromoInput,
    selectedCustomerId, setSelectedCustomerId, selectedProductId, setSelectedProductId,
    selectedCustomerHistory, setSelectedCustomerHistory, loadingCustomerHistory, setLoadingCustomerHistory,
    selectedOrderId, setSelectedOrderId, selectedOnlineOrderId, setSelectedOnlineOrderId,
    selectedTechTicketId, setSelectedTechTicketId, orderSearch, setOrderSearch,
    onlineOrderSearch, setOnlineOrderSearch, onlineOrderStatusFilter, setOnlineOrderStatusFilter,
    customerSearch, setCustomerSearch, ticketStatusFilter, setTicketStatusFilter,
    lastInvoiceOrderId, setLastInvoiceOrderId, branchReportNote, setBranchReportNote,
  };
}
