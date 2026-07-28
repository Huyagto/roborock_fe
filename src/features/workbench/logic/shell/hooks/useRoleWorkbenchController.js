
"use client";

import { useEffect, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/ui/AuthContext";
import { usePermissions } from "@/features/permissions/logic/hooks/usePermissions";
import {
  workbenchCoreGateway,
} from "@/features/workbench-core/logic/api/workbenchCoreGateway";
import useUserManagement from "@/features/system-admin/logic/hooks/useUserManagement";
import useInventoryWorkbench from "@/features/inventory/logic/hooks/useInventoryWorkbench";
import useWarehouseFormOptions from "@/features/inventory/logic/hooks/useWarehouseFormOptions";
import useWarehouseWorkbenchActions from "@/features/inventory/logic/hooks/useWarehouseWorkbenchActions";
import useOperationsApprovals from "@/features/operations/logic/hooks/useOperationsApprovals";
import usePosWorkbench from "@/features/pos/logic/hooks/usePosWorkbench";
import useProcurementWorkbenchActions from "@/features/procurement/logic/hooks/useProcurementWorkbenchActions";
import useWorkbenchAnalytics from "@/features/reporting/logic/hooks/useWorkbenchAnalytics";
import useCustomerCareController from "@/features/customer-care/logic/hooks/useCustomerCareController";
import useTechWorkbench from "@/features/after-sales/logic/technical/hooks/useTechWorkbench";
import useWorkbenchCapabilities from "./useWorkbenchCapabilities";
import useWorkbenchDataState from "./useWorkbenchDataState";
import useWorkbenchForms from "./useWorkbenchForms";
import useWorkbenchInitialLoad from "./useWorkbenchInitialLoad";
import useWorkbenchNavigation from "./useWorkbenchNavigation";
import useWorkbenchSectionState from "./useWorkbenchSectionState";
import useWorkbenchUiState from "./useWorkbenchUiState";
import useWorkbenchFormInitialization from "./useWorkbenchFormInitialization";
import { createWorkbenchRendererContract } from "../model/createWorkbenchRendererContract";
import {
  WORKBENCH_TABLE_PAGE_SIZE,
} from "@/features/workbench/logic/domain/workbenchConstants";
import {
  money,
  formatCountBadge,
  getCustomerLabel,
  getCustomerContact,
  getNotificationTitle,
  getNotificationBody,
  parseShippingAddress,
  dateTime,
} from "@/shared/lib/operationalPresentation";
import {
  getTicketTypeLabel,
  getTechClassificationLabel,
  getTechRecommendationLabel,
  getUserStatusLabel,
} from "@/features/workbench/logic/domain/workbenchLabels";
import {
  getOnlineOrderStatusLabel,
  getPosOrderStatusLabel,
  getWarehousePickRequestStatusLabel,
} from "@/shared/lib/operationalStatusLabels";
import {
  normalizeVietnameseText,
} from "@/shared/lib/textNormalization";
import {
  getApprovedProcurementRows,
} from "@/features/procurement/logic/model/procurementSelectors";
import {
  getScopedUsers,
  getUserRoleOptions,
} from "@/features/system-admin/logic/model/userSelectors";
import { getDashboardPathForUser } from "@/features/auth/logic/domain/roleAccess";

import { hasAnyPermission } from "@/shared/lib/access";

export default function useRoleWorkbenchController({ role: initialRoleScope }) {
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
    canUseWarehouseViews,
    canUseOperationsViews,
    canUseBodViews,
  } = capabilities;
  const uiState = useWorkbenchUiState({ canCreatePosSale, user });
  const {
    auditLogPage, message, setMessage, error, setError, setLoading, setInitialLoading,
    posCart, setPosCart, posSearch, posCategory, posPage,
    cashReceived, setCashReceived, promoCode, setPromoCode, promoInput, setPromoInput,
    selectedCustomerId, setSelectedCustomerId, selectedProductId, setSelectedProductId,
    setSelectedCustomerHistory, setLoadingCustomerHistory,
    selectedOrderId, selectedOnlineOrderId, setSelectedOnlineOrderId,
    selectedTechTicketId, orderSearch,
    onlineOrderSearch, onlineOrderStatusFilter,
    customerSearch, ticketStatusFilter,
    setLastInvoiceOrderId, branchReportNote, setBranchReportNote,
  } = uiState;


  const availableItems = useMemo(() => {
    return registry.filter((module) => hasAnyPermission(user, module.permissions));
  }, [user, registry]);

  const items = useMemo(
    () => (availableItems.length > 0 ? availableItems : [{ id: "empty", label: "Không có chức năng", icon: null }]),
    [availableItems],
  );
  const workbenchData = useWorkbenchDataState();
  const {
    branches, warehouses,
    inventory, setInventory, inventoryHistory, transfers, setTransfers,
    stocktakings, setStocktakings, faultyProducts, setFaultyProducts,
    posOrders, setPosOrders, pickRequests, setPickRequests, importReceipts, setImportReceipts,
    suppliers, setSuppliers, procurementRequests, setProcurementRequests,
    onlineOrders, setOnlineOrders, customers, setCustomers,
    users, setUsers, roles,
    diagnostics, setDiagnostics, notifications, setNotifications,
    customerTickets, setCustomerTickets,
  } = workbenchData;
  const inventoryWorkbench = useInventoryWorkbench({ branches, inventory, inventoryHistory, warehouses });
  const {
    inventoryBranchId, inventorySummaryRows, lowStockRows, selectedInventoryId,
    setInventoryBranchId, setInventoryPage, setInventoryWarehouseId, setSelectedInventoryId,
  } = inventoryWorkbench;
  const sectionState = useWorkbenchSectionState({ items, pathname, searchParams, setError, setMessage });
  const {
    activeId,
    selectSection: handleActiveIdChange,
  } = sectionState;

  const forms = useWorkbenchForms();
  const {
    transferForm, setTransferForm, importForm, setImportForm, faultyForm, setFaultyForm,
    stocktakingForm, setStocktakingForm, procurementReceiveForm,
    opsFaultyEscalation, setOpsFaultyEscalation, posSaleForm, setPosSaleForm,
    customerForm, setCustomerForm, ticketForm, setTicketForm,
    serviceOrderForm, setServiceOrderForm, techForm, setTechForm,
  } = forms;
  useEffect(() => {
    const targetPath = getDashboardPathForUser(user, "/");
    if (targetPath && targetPath !== pathname) router.replace(targetPath);
  }, [pathname, router, user]);

  useWorkbenchInitialLoad({ auditLogPage, can, capabilities, state: workbenchData, setError, setInitialLoading });
  useWorkbenchFormInitialization({ branches, inventory, posSaleForm, setFaultyForm, setImportForm, setPosSaleForm, setStocktakingForm, setTransferForm, transferForm, warehouses });

  const warehouseFormOptions = useWarehouseFormOptions({
    importForm, importReceipts, inventory, procurementRequests, setImportForm, setStocktakingForm,
    setTransferForm, stocktakingForm, suppliers, transferForm, warehouses,
  });
  const {
    getInventorySystemQuantity, procurementProductOptionMap,
    procurementProductOptions, transferSourceProductOptionMap,
    transferSourceProductOptions,
  } = warehouseFormOptions;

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

  const userManagement = useUserManagement({
    can,
    roles,
    users,
    scopedUsers,
    setUsers,
    setLoading,
    setMessage,
    setError,
  });
  const posWorkbench = usePosWorkbench({
    can,
    user,
    branches,
    inventory,
    setInventory,
    customers,
    notifications,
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
    setTicketForm,
    setPosOrders,
    setLastInvoiceOrderId,
    setLoading,
    setMessage,
    setError,
  });
  const {
    filteredPosInventory,
    myPosOrders,
    selectedOrder,
  } = posWorkbench;

  const customerService = useCustomerCareController({
    branches, can, canUseServiceViews, canUseSupervisorViews, customerForm, customerSearch,
    customers, customerTickets, getTicketTypeLabel, myPosOrders, onlineOrders,
    onlineOrderSearch, onlineOrderStatusFilter, parseShippingAddress, selectedOnlineOrderId,
    selectedOrder, serviceOrderForm, setActiveSection: handleActiveIdChange, setCustomerForm,
    setCustomers, setCustomerTickets, setError, setLoading, setLoadingCustomerHistory,
    setMessage, setOnlineOrders, setSelectedCustomerHistory, setSelectedCustomerId,
    setSelectedOnlineOrderId, setServiceOrderForm, setTicketForm, ticketForm, ticketStatusFilter,
  });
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

  const techWorkbench = useTechWorkbench({
    can, customerTickets, diagnostics, faultyProducts, selectedTechTicketId, setActiveId: handleActiveIdChange,
    setCustomerTickets, setDiagnostics, setError, setFaultyProducts, setLoading, setMessage,
    setTechForm, techForm,
  });
  const analytics = useWorkbenchAnalytics({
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
  const operationsApprovals = useOperationsApprovals({
    can,
    canUseSupervisorViews,
    currentWorkbenchBranchId,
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
    setTransfers,
    setFaultyProducts,
    opsFaultyEscalation,
    setOpsFaultyEscalation,
    setLoading,
    setMessage,
    setError,
    branches,
  });
  const warehouseActions = useWarehouseWorkbenchActions({
    can, canCreateOutbound, canUseSupervisorViews, faultyForm, getInventorySystemQuantity,
    importForm, inventory, pickRequests, procurementProductOptionMap, procurementProductOptions,
    procurementReceiveForm, setError, setFaultyProducts, setImportForm, setImportReceipts,
    setInventory, setLoading, setMessage, setPickRequests, setPosOrders, setProcurementRequests,
    setStocktakingForm, setStocktakings, setSuppliers, setTransferForm, setTransfers, stocktakingForm,
    stocktakings, transferForm, transferSourceProductOptionMap, transferSourceProductOptions,
  });
  const procurementActions = useProcurementWorkbenchActions({
    importForm, procurementProductOptionMap, procurementProductOptions, setError, setImportForm,
    setLoading, setMessage, setProcurementRequests,
  });
  async function refreshNotifications() {
    try {
      const data = await workbenchCoreGateway.listNotifications();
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
    pendingPickCount: pickRequests.length,
    notifications,
  });

  const sectionRendererProps = createWorkbenchRendererContract({
    sources: [
      capabilities,
      uiState,
      workbenchData,
      inventoryWorkbench,
      sectionState,
      forms,
      warehouseFormOptions,
      userManagement,
      posWorkbench,
      customerService,
      techWorkbench,
      analytics,
      operationsApprovals,
      warehouseActions,
      procurementActions,
    ],
    overrides: {
      activeId,
      approvedProcurementRows,
      can,
      currentWorkbenchBranchId,
      dateTime,
      formatCountBadge,
      getCustomerContact,
      getCustomerLabel,
      getNotificationBody,
      getNotificationTitle,
      getOnlineOrderStatusLabel,
      getPosOrderStatusLabel,
      getTechClassificationLabel,
      getTechRecommendationLabel,
      getTicketTypeLabel,
      getUserStatusLabel,
      getWarehousePickRequestStatusLabel,
      handleActiveIdChange,
      money,
      normalizeVietnameseText,
      refreshNotifications,
      scopedUsers,
      user,
      userRoleOptions,
      WORKBENCH_TABLE_PAGE_SIZE,
    },
  });

  return {
    activeId,
    assignedBranches: isBranchWorkbench ? branches : [],
    currentBranchId: currentWorkbenchBranchId,
    error,
    items: navigationItems,
    message,
    onClearMessage: () => setMessage(""),
    onClearError: () => setError(""),
    onLogout: logout,
    onSelect: handleActiveIdChange,
    rendererContract: sectionRendererProps,
    user,
  };
}
