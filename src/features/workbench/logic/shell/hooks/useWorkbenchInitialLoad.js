import { useEffect, useRef } from "react";
import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";
import { posGateway } from "@/features/pos/logic/api/posGateway";
import { normalizeWorkbenchData } from "@/shared/lib/normalizeOperationalData";
import { registerCoreLoadTasks } from "../data/registerCoreLoadTasks";
import { registerAdminLoadTasks } from "@/features/system-admin/logic/data/registerAdminLoadTasks";
import { registerBodLoadTasks } from "@/features/executive/logic/data/registerBodLoadTasks";
import { registerInventoryLoadTasks } from "@/features/inventory/logic/data/registerInventoryLoadTasks";
import { registerPosLoadTasks } from "@/features/pos/logic/data/registerPosLoadTasks";
import { registerProcurementLoadTasks } from "@/features/procurement/logic/data/registerProcurementLoadTasks";
import {
  registerCustomerCareLoadTasks,
} from "@/features/customer-care/logic/data/registerCustomerCareLoadTasks";
import { registerTechLoadTasks } from "@/features/after-sales/logic/technical/data/registerTechLoadTasks";

function registerInitialLoadTasks(context) {
  registerCoreLoadTasks(context);
  registerInventoryLoadTasks(context);
  registerProcurementLoadTasks(context);
  registerPosLoadTasks(context);
  registerCustomerCareLoadTasks(context);
  registerAdminLoadTasks(context);
  registerBodLoadTasks(context);
  registerTechLoadTasks(context);
}

export default function useWorkbenchInitialLoad({
  auditLogPage,
  can,
  capabilities: {
    canReadAnalytics,
    canReadCampaigns,
    canReadContracts,
    canReadLeads,
    canReadPartners,
    canUseBodViews,
    canUseOperationsViews,
    canUseServiceViews,
    canUseTechViews,
  },
  state: {
    setAuditLogPagination,
    setAuditLogs,
    setBodSummary,
    setBranches,
    setCampaigns,
    setContracts,
    setCustomerTickets,
    setCustomers,
    setDiagnostics,
    setFaultyProducts,
    setImportReceipts,
    setInventory,
    setInventoryHistory,
    setLeads,
    setNotifications,
    setOnlineOrders,
    setOverview,
    setPartners,
    setPickRequests,
    setPosOrders,
    setProcurementRequests,
    setRoles,
    setStocktakings,
    setSuppliers,
    setTransfers,
    setUsers,
    setWarehouses,
  },
  setError,
  setInitialLoading,
}) {
  const hasCompletedInitialLoadRef = useRef(false);

  useEffect(() => {
    let mounted = true;

    async function loadData() {
      if (!hasCompletedInitialLoadRef.current) setInitialLoading(true);
      setError("");
      const failedLoads = [];
      const tasks = [];
      const queueTask = (label, taskFactory) => {
        tasks.push(Promise.resolve().then(taskFactory).catch((error) => {
          failedLoads.push({ label, message: error?.message || "Không thể tải dữ liệu." });
        }));
      };

      try {
        const capabilities = {
          canReadAnalytics,
          canReadCampaigns,
          canReadContracts,
          canReadLeads,
          canReadPartners,
          canUseBodViews,
          canUseOperationsViews,
          canUseServiceViews,
          canUseTechViews,
        };
        const state = {
          setAuditLogPagination,
          setAuditLogs,
          setBodSummary,
          setBranches,
          setCampaigns,
          setContracts,
          setCustomerTickets,
          setCustomers,
          setDiagnostics,
          setFaultyProducts,
          setImportReceipts,
          setInventory,
          setInventoryHistory,
          setLeads,
          setNotifications,
          setOnlineOrders,
          setOverview,
          setPartners,
          setPickRequests,
          setPosOrders,
          setProcurementRequests,
          setRoles,
          setStocktakings,
          setSuppliers,
          setTransfers,
          setUsers,
          setWarehouses,
        };
        registerInitialLoadTasks({
          auditLogPage,
          can,
          capabilities,
          isMounted: () => mounted,
          queueTask,
          state,
        });
        await Promise.all(tasks);

        if (mounted && failedLoads.length) {
          const firstFailure = failedLoads[0];
          const suffix = failedLoads.length > 1 ? ` và ${failedLoads.length - 1} nguồn khác` : "";
          setError(`Không thể tải ${firstFailure.label}${suffix}. Các chức năng còn lại vẫn có thể tiếp tục dùng.`);
        }
      } catch (error) {
        if (mounted) setError(error?.message || "Không thể tải dữ liệu workbench.");
      } finally {
        if (mounted) {
          hasCompletedInitialLoadRef.current = true;
          setInitialLoading(false);
        }
      }
    }

    void loadData();
    return () => {
      mounted = false;
    };
  }, [
    auditLogPage,
    can,
    canReadAnalytics,
    canReadCampaigns,
    canReadContracts,
    canReadLeads,
    canReadPartners,
    canUseBodViews,
    canUseOperationsViews,
    canUseServiceViews,
    canUseTechViews,
    setAuditLogPagination,
    setAuditLogs,
    setBodSummary,
    setBranches,
    setCampaigns,
    setContracts,
    setCustomerTickets,
    setCustomers,
    setDiagnostics,
    setError,
    setFaultyProducts,
    setImportReceipts,
    setInitialLoading,
    setInventory,
    setInventoryHistory,
    setLeads,
    setNotifications,
    setOnlineOrders,
    setOverview,
    setPartners,
    setPickRequests,
    setPosOrders,
    setProcurementRequests,
    setRoles,
    setStocktakings,
    setSuppliers,
    setTransfers,
    setUsers,
    setWarehouses,
  ]);

  useEffect(() => {
    const shouldRefreshPos = can("pos.sale.create") || can("pos.sale.read");
    const shouldRefreshPickRequests = can("inventory.outbound.create");
    const shouldRefreshInventory = can("inventory.read") || can("warranty.replacement_issue");
    const shouldRefreshInventoryHistory = can("inventory.read") || can("inventory.outbound.create") || can("inventory.inbound.create") || can("warranty.replacement_issue");
    const shouldRefreshFaultyProducts = can("repair.read") || can("workflow.approve") || can("warranty.replacement_issue");
    if (!shouldRefreshPos && !shouldRefreshPickRequests && !shouldRefreshInventory && !shouldRefreshInventoryHistory && !shouldRefreshFaultyProducts) return undefined;

    const refreshLiveQueues = async () => {
      try {
        const tasks = [];
        if (shouldRefreshPos) {
          tasks.push(posGateway.listPosOrders().then((data) => setPosOrders(normalizeWorkbenchData(data || []))));
        }
        if (shouldRefreshPickRequests) {
          tasks.push(inventoryGateway.listWarehousePickRequests().then((data) => setPickRequests(normalizeWorkbenchData(data || []))));
        }
        await Promise.all(tasks);
      } catch {
        // Background refresh must not interrupt an active workflow.
      }
    };

    const refreshInventoryAfterWarrantyReplacement = async () => {
      try {
        const tasks = [];
        if (shouldRefreshInventory) tasks.push(inventoryGateway.listInventory().then((data) => setInventory(normalizeWorkbenchData(data || []))));
        if (shouldRefreshInventoryHistory) tasks.push(inventoryGateway.listInventoryHistory().then((data) => setInventoryHistory(normalizeWorkbenchData(data || []))));
        if (shouldRefreshFaultyProducts) tasks.push(inventoryGateway.listFaultyProducts().then((data) => setFaultyProducts(normalizeWorkbenchData(data || []))));
        await Promise.all(tasks);
      } catch {
        // The confirmed replacement remains valid; only the background display refresh failed.
      }
    };

    const refreshFromRealtime = (event) => {
      if (["workbench.changed", "workflow.changed"].includes(event.detail?.type)) void refreshLiveQueues();
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void refreshLiveQueues();
    };

    window.addEventListener("robo:realtime", refreshFromRealtime);
    window.addEventListener("workbench:inventory-refresh", refreshInventoryAfterWarrantyReplacement);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.removeEventListener("robo:realtime", refreshFromRealtime);
      window.removeEventListener("workbench:inventory-refresh", refreshInventoryAfterWarrantyReplacement);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [can, setFaultyProducts, setInventory, setInventoryHistory, setPickRequests, setPosOrders]);
}
