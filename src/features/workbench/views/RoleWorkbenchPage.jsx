"use client";

import { useCallback, useEffect, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/components/AuthContext";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import useWorkbenchCapabilities from "@/features/workbench/hooks/useWorkbenchCapabilities";
import useApprovalsWorkbench from "@/features/workbench/hooks/useApprovalsWorkbench";
import useUserManagement from "@/features/workbench/hooks/useUserManagement";
import usePosWorkbench from "@/features/workbench/hooks/usePosWorkbench";
import useWorkbenchDataState from "@/features/workbench/hooks/useWorkbenchDataState";
import useWorkbenchForms from "@/features/workbench/hooks/useWorkbenchForms";
import useWorkbenchInitialLoad from "@/features/workbench/hooks/useWorkbenchInitialLoad";
import useWorkbenchNavigation from "@/features/workbench/hooks/useWorkbenchNavigation";
import useWorkbenchSectionState from "@/features/workbench/hooks/useWorkbenchSectionState";
import useWorkbenchUiState from "@/features/workbench/hooks/useWorkbenchUiState";
import useWorkbenchFormInitialization from "@/features/workbench/hooks/useWorkbenchFormInitialization";
import useWorkbenchAnalytics from "@/features/workbench/hooks/useWorkbenchAnalytics";
import useTechWorkbench from "@/features/workbench/hooks/useTechWorkbench";
import useServiceWorkbench from "@/features/workbench/hooks/useServiceWorkbench";
import useInventoryWorkbench from "@/features/workbench/hooks/useInventoryWorkbench";
import useWarehouseWorkbenchActions from "@/features/workbench/hooks/useWarehouseWorkbenchActions";
import useProcurementWorkbenchActions from "@/features/workbench/hooks/useProcurementWorkbenchActions";
import useWarehouseFormOptions from "@/features/workbench/hooks/useWarehouseFormOptions";
import RoleWorkbenchView from "@/features/workbench/views/RoleWorkbenchView";
import createWorkbenchRendererContract from "@/features/workbench/contracts/createWorkbenchRendererContract";
import {
  WORKBENCH_TABLE_PAGE_SIZE,
  money,
  formatCountBadge,
  getCustomerLabel,
  getCustomerContact,
  getNotificationTitle,
  getNotificationBody,
  getTicketTypeLabel,
  getTechClassificationLabel,
  getTechRecommendationLabel,
  getUserStatusLabel,
  parseShippingAddress,
  dateTime,
  normalizeVietnameseText,
  getOnlineOrderStatusLabel,
  getPosOrderStatusLabel,
  getWarehousePickRequestStatusLabel,
} from "@/features/workbench/utils/workbenchShared";
import {
  getApprovedProcurementRows,
  getFilteredCustomers,
  getFilteredOnlineOrders,
  getScopedUsers,
  getSelectedOnlineOrder,
  getSelectedOnlineOrderHistory,
  getUserRoleOptions,
} from "@/features/workbench/view-models";
import { getDashboardPathForUser } from "@/features/auth/domain/roleAccess";

import { hasAnyPermission } from "@/shared/lib/access";

export default function RoleWorkbenchPage({ role: initialRoleScope }) {
  const { user, logout } = useAuth();
  const { can } = usePermissions();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const capabilities = useWorkbenchCapabilities({ user, roleScope: initialRoleScope, pathname, can });
  const {
    registry,
    isBranchWorkbench,
    isExecutiveWorkbench,
    canCreatePosSale,
    canCreateOutbound,
    canUseSupervisorViews,
    canUseServiceViews,
    canUseTechViews,
    canUseWarehouseViews,
    canUseOperationsViews,
    canUseBodViews,
  } = capabilities;
  const {
    auditLogPage, setAuditLogPage, message, setMessage, error, setError, loading, setLoading,
    posCart, setPosCart, posSearch, setPosSearch, posCategory, setPosCategory, posPage, setPosPage,
    cashReceived, setCashReceived, promoCode, setPromoCode, promoInput, setPromoInput,
    selectedCustomerId, setSelectedCustomerId, selectedProductId, setSelectedProductId,
    selectedOrderId, setSelectedOrderId, selectedOnlineOrderId, setSelectedOnlineOrderId,
    selectedTechTicketId, setSelectedTechTicketId, orderSearch, setOrderSearch,
    onlineOrderSearch, setOnlineOrderSearch, onlineOrderStatusFilter, setOnlineOrderStatusFilter,
    customerSearch, setCustomerSearch, ticketStatusFilter, setTicketStatusFilter,
    lastInvoiceOrderId, setLastInvoiceOrderId, branchReportNote, setBranchReportNote,
  } = useWorkbenchUiState({ canCreatePosSale, user });


  const availableItems = useMemo(() => {
    return registry.filter((module) => hasAnyPermission(user, module.permissions));
  }, [user, registry]);

  const items = useMemo(
    () => (availableItems.length > 0 ? availableItems : [{ id: "empty", label: "Không có chức năng", icon: null }]),
    [availableItems],
  );
  const workbenchData = useWorkbenchDataState();
  const {
    overview, branches, warehouses,
    inventory, setInventory, inventoryHistory, transfers, setTransfers,
    stocktakings, setStocktakings, faultyProducts, setFaultyProducts, shifts, setShifts,
    posOrders, setPosOrders, pickRequests, setPickRequests, importReceipts, setImportReceipts,
    suppliers, setSuppliers, procurementRequests, setProcurementRequests,
    onlineOrders, setOnlineOrders, customers, setCustomers, bodSummary,
    users, setUsers, roles, auditLogs,
    auditLogPagination, partners, campaigns,
    leads, contracts, appointments,
    diagnostics, setDiagnostics, parts, notifications, setNotifications,
    customerTickets, setCustomerTickets,
  } = workbenchData;
  const {
    inventoryBranchId, inventoryHistoryRows, inventoryScopeLabel, inventorySearch,
    inventorySummaryRows, inventoryTotalPages, inventoryWarehouseId, inventoryWarehouseOptions,
    lowStockRows, pagedInventoryRows, safeInventoryPage, selectedInventoryId, selectedInventoryRow,
    setInventoryBranchId, setInventoryPage, setInventorySearch, setInventoryWarehouseId, setSelectedInventoryId,
  } = useInventoryWorkbench({ branches, inventory, inventoryHistory, warehouses });
  const {
    activeId,
    selectSection: handleActiveIdChange,
    setActiveId,
  } = useWorkbenchSectionState({ items, pathname, router, searchParams, setError, setMessage });

  const {
    transferForm, setTransferForm, importForm, setImportForm, faultyForm, setFaultyForm,
    stocktakingForm, setStocktakingForm, procurementReceiveForm, setProcurementReceiveForm,
    opsFaultyEscalation, setOpsFaultyEscalation, posSaleForm, setPosSaleForm,
    customerForm, setCustomerForm, ticketForm, setTicketForm,
    serviceOrderForm, setServiceOrderForm, techForm, setTechForm,
  } = useWorkbenchForms();
  useEffect(() => {
    const targetPath = getDashboardPathForUser(user, "/");
    if (targetPath && targetPath !== pathname) router.replace(targetPath);
  }, [pathname, router, user]);

  useWorkbenchInitialLoad({ auditLogPage, can, ...capabilities, ...workbenchData, setError, setLoading });
  useWorkbenchFormInitialization({ branches, inventory, posSaleForm, setFaultyForm, setImportForm, setPosSaleForm, setStocktakingForm, setTransferForm, transferForm, warehouses });

  const {
    currentInventoryProducts, getInventorySystemQuantity, procurementProductOptionMap,
    procurementProductOptions, transferDestinationWarehouses, transferSourceProductOptionMap,
    transferSourceProductOptions,
  } = useWarehouseFormOptions({
    importForm, importReceipts, inventory, procurementRequests, setImportForm, setStocktakingForm,
    setTransferForm, stocktakingForm, suppliers, transferForm, warehouses,
  });

  useEffect(() => {
    const firstOpenShift = shifts.find((shift) => shift.status === "OPEN");
    if (!posSaleForm.shiftId && firstOpenShift) {
      window.setTimeout(() => setPosSaleForm((current) => ({ ...current, shiftId: String(firstOpenShift.id), branchId: String(firstOpenShift.branch.id) })), 0);
    }
  }, [posSaleForm.shiftId, setPosSaleForm, shifts]);

  const approvedProcurementRows = useMemo(
    () => getApprovedProcurementRows(procurementRequests),
    [procurementRequests],
  );

  const scopedUsers = useMemo(
    () => getScopedUsers({ canUseSupervisorViews, users, branches }),
    [branches, canUseSupervisorViews, users],
  );

  const userRoleOptions = useMemo(
    () => getUserRoleOptions({ roles, users }),
    [roles, users],
  );

  const {
    employeeEdit,
    setEmployeeEdit,
    userCreateForm,
    setUserCreateForm,
    userBranchFilter,
    setUserBranchFilter,
    visibleUsers,
    startEmployeeEdit,
    cancelEmployeeEdit,
    toggleEmployeeBranch,
    saveEmployeeEdit,
    submitUserCreate,
    toggleEmployeeStatus,
  } = useUserManagement({
    can,
    roles,
    users,
    scopedUsers,
    setUsers,
    setLoading,
    setMessage,
    setError,
  });

  const {
    posCartSubtotal,
    posInventoryRows,
    posCategories,
    filteredPosInventory,
    posTotalPages,
    safePosPage,
    pagedPosInventory,
    pendingPosPickOrders,
    selectedCustomer,
    selectedProductRow,
    appliedPromotion,
    promoDiscount,
    posCartTotal,
    cashChange,
    cashShortage,
    myPosOrders,
    selectedOrder,
    posSaleHistoryRows,
    unreadNotificationsCount,
    updateCashReceived,
    addProductToCart,
    updateCartQuantity,
    applyPromoCode,
    submitPosSale,
    requestWarehouseForPosProduct,
    cancelPosOrder,
    printInvoice,
    exportInvoice,
  } = usePosWorkbench({
    can,
    user,
    branches,
    inventory,
    customers,
    notifications,
    shifts,
    posOrders,
    posSaleForm,
    setPosSaleForm,
    posCart,
    setPosCart,
    posSearch,
    posCategory,
    posPage,
    cashReceived,
    setCashReceived,
    promoCode,
    setPromoCode,
    promoInput,
    setPromoInput,
    selectedCustomerId,
    selectedProductId,
    selectedOrderId,
    orderSearch,
    setSelectedProductId,
    setSelectedOrderId,
    setTicketForm,
    setPosOrders,
    setShifts,
    setLastInvoiceOrderId,
    setLoading,
    setMessage,
    setError,
  });

  const loadCustomerHistory = useCallback(async (customerId) => {
    if (!customerId) {
      setSelectedCustomerHistory(null);
      return null;
    }

    setLoadingCustomerHistory(true);
    try {
      const data = await workbenchApi.getCustomerHistory(customerId);
      setSelectedCustomerHistory(data || null);
      return data || null;
    } catch (nextError) {
      setSelectedCustomerHistory(null);
      setError(nextError.message || "Không tải được lịch sử đơn POS của khách hàng.");
      return null;
    } finally {
      setLoadingCustomerHistory(false);
    }
  }, [setError]);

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

  // Shared form sync helpers live above the effects that depend on them
  // so the component stays safe from use-before-initialization regressions.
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

    setTicketForm((current) => ({
      ...current,
      orderId: String(order.id),
    }));
  }, [branches, setSelectedOnlineOrderId, setServiceOrderForm, setTicketForm]);

  useEffect(() => {
    if (!selectedProductId && filteredPosInventory.length) {
      window.setTimeout(() => setSelectedProductId(String(filteredPosInventory[0].id)), 0);
    }
  }, [filteredPosInventory, selectedProductId, setSelectedProductId]);

  useEffect(() => {
    if (!selectedInventoryId) return;
    if (inventorySummaryRows.some((row) => String(row.id) === String(selectedInventoryId))) return;

    const timer = window.setTimeout(() => {
      setSelectedInventoryId("");
    }, 0);

    return () => window.clearTimeout(timer);
  }, [inventorySummaryRows, selectedInventoryId, setSelectedInventoryId]);

  const currentWorkbenchBranchId = canCreatePosSale && !canUseSupervisorViews
    ? posSaleForm.branchId || branches[0]?.id || ""
    : canUseSupervisorViews
      ? branches[0]?.id || ""
      : isBranchWorkbench
        ? branches[0]?.id || ""
        : "";

  useEffect(() => {
    if (!isBranchWorkbench) return;
    if (!currentWorkbenchBranchId) return;
    if (inventoryBranchId) return;

    const timer = window.setTimeout(() => {
      setInventoryBranchId(String(currentWorkbenchBranchId));
      setInventoryWarehouseId("");
      setInventoryPage(1);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [currentWorkbenchBranchId, inventoryBranchId, isBranchWorkbench, setInventoryBranchId, setInventoryPage, setInventoryWarehouseId]);

  useEffect(() => {
    if (!selectedOrderId && myPosOrders.length) {
      window.setTimeout(() => {
        setSelectedOrderId(String(myPosOrders[0].id));
        setTicketForm((current) => ({ ...current, orderId: String(myPosOrders[0].id) }));
      }, 0);
    }
  }, [myPosOrders, selectedOrderId, setSelectedOrderId, setTicketForm]);

  useEffect(() => {
    if (!selectedOnlineOrderId && filteredOnlineOrders.length) {
      window.setTimeout(() => syncServiceOrderForm(filteredOnlineOrders[0]), 0);
    }
  }, [filteredOnlineOrders, selectedOnlineOrderId, syncServiceOrderForm]);

  const {
    acceptTechTicket, escalateTechCase, preloadTechDiagnostic, returnWarrantyRows,
    saveTechDiagnostic, selectedTechTicket, techFaultyReportRows, techFaultyRows,
    techHistoryRows, techWarrantyTickets,
  } = useTechWorkbench({
    can, customerTickets, diagnostics, faultyProducts, selectedTechTicketId, setActiveId,
    setCustomerTickets, setDiagnostics, setError, setFaultyProducts, setLoading, setMessage,
    setTechForm, techForm,
  });

  const {
    operationsBranchInventoryRows,
    operationsBranchRevenueRows,
    operationsOrderStatusRows,
    operationsSlowMovingRows,
    operationsTransferAvailabilityRows,
    reportRevenueByDayRows,
    reportRevenueByMonthRows,
    reportRevenueByYearRows,
    supervisorEmployeeSalesRows,
    supervisorOrderStatusRows,
    supervisorTransferRows,
    warehouseTransferHistoryRows,
  } = useWorkbenchAnalytics({
    branches,
    canUseSupervisorViews,
    canUseWarehouseViews,
    currentWorkbenchBranchId,
    inventory,
    inventorySummaryRows,
    isExecutiveWorkbench,
    myPosOrders,
    onlineOrders,
    posOrders,
    transferProductId: transferForm.productId,
    transfers,
    user,
  });

  const {
    pendingStocktakingApprovals,
    operationsProcurementRows,
    operationsFaultyRows,
    markNotificationRead,
    approveStocktakingReport,
    submitBranchReport,
    updateProcurementStatusAction,
    updateFaultyStatus,
    submitOpsFaultyEscalation,
  } = useApprovalsWorkbench({
    can,
    canUseSupervisorViews,
    isExecutiveWorkbench,
    notifications,
    stocktakings,
    procurementRequests,
    faultyProducts,
    branchReportNote,
    setBranchReportNote,
    setNotifications,
    setStocktakings,
    setProcurementRequests,
    setFaultyProducts,
    opsFaultyEscalation,
    setOpsFaultyEscalation,
    setLoading,
    setMessage,
    setError,
    branches,
  });

  const filteredServiceTickets = useMemo(() => {
    return customerTickets.filter((ticket) => {
      if (ticketStatusFilter && ticket.status !== ticketStatusFilter) return false;
      return true;
    });
  }, [customerTickets, ticketStatusFilter]);

  const selectedOnlineOrderHistory = useMemo(
    () => getSelectedOnlineOrderHistory({ filteredServiceTickets, selectedOnlineOrder }),
    [filteredServiceTickets, selectedOnlineOrder],
  );

  const {
    createShippingOrder, requestWarehouseForOnlineOrder, simulateShippingDelivered,
    startCustomerCreate, startCustomerEdit, submitCustomerForm, submitCustomerTicket,
    submitOnlineOrderUpdate, updateCustomerTicketStatusAction, updateOnlineOrderStatus,
  } = useServiceWorkbench({
    can, canUseServiceViews, canUseSupervisorViews, customerForm, getTicketTypeLabel,
    myPosOrders, onlineOrders, parseShippingAddress, selectedOnlineOrder, selectedOrder,
    serviceOrderForm, setCustomerForm, setCustomers, setCustomerTickets, setError,
    setLoading, setMessage, setOnlineOrders, setSelectedCustomerId, setSelectedOnlineOrderId,
    setTicketForm, syncServiceOrderForm, ticketForm,
  });
  const {
    addImportItem, addStocktakingItem, addTransferItem, completePickRequest,
    confirmProcurementReceipt, exportTransferSlip, removeImportItem, removeStocktakingItem,
    removeTransferItem, submitFaultyProduct, submitImportReceipt, submitStocktaking,
    submitStocktakingReport, submitTransfer, updateImportItem, updateStocktakingItem,
    updateTransferItem, updateTransferStatus,
  } = useWarehouseWorkbenchActions({
    can, canCreateOutbound, canUseSupervisorViews, faultyForm, getInventorySystemQuantity,
    importForm, inventory, pickRequests, procurementProductOptionMap, procurementProductOptions,
    procurementReceiveForm, setError, setFaultyProducts, setImportForm, setImportReceipts,
    setInventory, setLoading, setMessage, setPickRequests, setPosOrders, setProcurementRequests,
    setStocktakingForm, setStocktakings, setSuppliers, setTransferForm, setTransfers, stocktakingForm,
    stocktakings, transferForm, transferSourceProductOptionMap, transferSourceProductOptions,
  });

  const { submitProcurementRequest, submitSupervisorProcurementRequest } = useProcurementWorkbenchActions({
    importForm, procurementProductOptionMap, procurementProductOptions, setError, setImportForm,
    setLoading, setMessage, setProcurementRequests,
  });

  async function refreshNotifications() {
    try {
      const data = await workbenchApi.listNotifications();
      setNotifications(data || []);
    } catch (nextError) {
      setError(nextError.message);
    }
  }

  const navigationItems = useWorkbenchNavigation({
    items,
    canUseBodViews,
    canUseOperationsViews,
    canUseWarehouseViews,
    transfers,
    procurementRequests,
    lowStockCount: lowStockRows.length,
    operationsFaultyCount: operationsFaultyRows.length,
    notifications,
    importReceiptCount: importReceipts.length,
    pendingPickCount: pickRequests.length,
  });

  const sectionRendererProps = createWorkbenchRendererContract({
    acceptTechTicket, activeId, addImportItem, addProductToCart, addStocktakingItem, addTransferItem, appliedPromotion, applyPromoCode,
    appointments, approvedProcurementRows, approveStocktakingReport, auditLogPagination, auditLogs, bodSummary, branches, branchReportNote,
    campaigns, can, cancelEmployeeEdit, cancelPosOrder, canCreateOutbound, canCreatePosSale, canUseBodViews, canUseOperationsViews,
    canUseServiceViews, canUseSupervisorViews, canUseTechViews, cashChange, cashReceived, cashShortage, completePickRequest, confirmProcurementReceipt,
    contracts, createShippingOrder, currentInventoryProducts, customerForm, customers, customerSearch, dateTime, employeeEdit,
    escalateTechCase, exportInvoice, exportTransferSlip, faultyForm, faultyProducts, filteredCustomers, filteredOnlineOrders, filteredPosInventory,
    filteredServiceTickets, formatCountBadge, getCustomerContact, getCustomerLabel, getNotificationBody, getNotificationTitle, getOnlineOrderStatusLabel, getPosOrderStatusLabel,
    getTechClassificationLabel, getTechRecommendationLabel, getTicketTypeLabel, getUserStatusLabel, getWarehousePickRequestStatusLabel, handleActiveIdChange, importForm, importReceipts,
    inventory, inventoryBranchId, inventoryHistoryRows, inventoryScopeLabel, inventorySearch, inventorySummaryRows, inventoryTotalPages, inventoryWarehouseId,
    inventoryWarehouseOptions, isBranchWorkbench, lastInvoiceOrderId, leads, loading, lowStockRows, markNotificationRead, money,
    myPosOrders, normalizeVietnameseText, notifications, onlineOrders, onlineOrderSearch, onlineOrderStatusFilter, operationsBranchInventoryRows, operationsBranchRevenueRows,
    operationsFaultyRows, operationsOrderStatusRows, operationsProcurementRows, operationsSlowMovingRows, operationsTransferAvailabilityRows, opsFaultyEscalation, orderSearch, overview,
    pagedInventoryRows, pagedPosInventory, partners, parts, pendingPosPickOrders, pendingStocktakingApprovals, pickRequests, posCart,
    posCartSubtotal, posCartTotal, posCategories, posCategory, posInventoryRows, posOrders, posSaleForm, posSaleHistoryRows,
    posSearch, posTotalPages, preloadTechDiagnostic, printInvoice, procurementProductOptionMap, procurementProductOptions, procurementReceiveForm, procurementRequests,
    promoCode, promoDiscount, promoInput, refreshNotifications, removeImportItem, removeStocktakingItem, removeTransferItem, reportRevenueByDayRows,
    reportRevenueByMonthRows, reportRevenueByYearRows, requestWarehouseForOnlineOrder, requestWarehouseForPosProduct, returnWarrantyRows, roles, safeInventoryPage, safePosPage,
    saveEmployeeEdit, saveTechDiagnostic, scopedUsers, selectedCustomer, selectedCustomerId, selectedInventoryId, selectedInventoryRow, selectedOnlineOrder,
    selectedOnlineOrderHistory, selectedOnlineOrderId, selectedOrder, selectedOrderId, selectedProductId, selectedProductRow, selectedTechTicket, serviceOrderForm,
    setAuditLogPage, setBranchReportNote, setCustomerForm, setCustomerSearch, setEmployeeEdit, setFaultyForm, setImportForm, setInventoryBranchId,
    setInventoryPage, setInventorySearch, setInventoryWarehouseId, setOnlineOrderSearch, setOnlineOrderStatusFilter, setOpsFaultyEscalation, setOrderSearch, setPosCategory,
    setPosPage, setPosSaleForm, setPosSearch, setProcurementReceiveForm, setPromoCode, setPromoInput, setSelectedCustomerId, setSelectedInventoryId,
    setSelectedOrderId, setSelectedProductId, setSelectedTechTicketId, setServiceOrderForm, setStocktakingForm, setTechForm, setTicketForm, setTicketStatusFilter,
    setTransferForm, setUserBranchFilter, setUserCreateForm, shifts, simulateShippingDelivered, startCustomerCreate, startCustomerEdit, startEmployeeEdit,
    stocktakingForm, stocktakings, submitBranchReport, submitCustomerForm, submitCustomerTicket, submitFaultyProduct, submitImportReceipt, submitOnlineOrderUpdate,
    submitOpsFaultyEscalation, submitPosSale, submitProcurementRequest, submitStocktaking, submitStocktakingReport, submitSupervisorProcurementRequest, submitTransfer, submitUserCreate,
    supervisorEmployeeSalesRows, supervisorOrderStatusRows, supervisorTransferRows, suppliers, syncServiceOrderForm, techFaultyReportRows, techFaultyRows, techForm,
    techHistoryRows, techWarrantyTickets, ticketForm, ticketStatusFilter, toggleEmployeeBranch, toggleEmployeeStatus, transferDestinationWarehouses, transferForm,
    transfers, transferSourceProductOptionMap, transferSourceProductOptions, unreadNotificationsCount, updateCartQuantity, updateCashReceived, updateCustomerTicketStatusAction, updateFaultyStatus,
    updateImportItem, updateOnlineOrderStatus, updateProcurementStatusAction, updateStocktakingItem, updateTransferItem, updateTransferStatus, user, userBranchFilter,
    userCreateForm, userRoleOptions, visibleUsers, warehouses, warehouseTransferHistoryRows, WORKBENCH_TABLE_PAGE_SIZE,
  });

  return (
    <RoleWorkbenchView
      activeId={activeId}
      assignedBranches={isBranchWorkbench ? branches : []}
      currentBranchId={currentWorkbenchBranchId}
      error={error}
      items={navigationItems}
      message={message}
      onLogout={logout}
      onSelect={handleActiveIdChange}
      rendererContract={sectionRendererProps}
      user={user}
    />
  );
}

