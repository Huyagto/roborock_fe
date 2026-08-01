import { useEffect, useRef } from "react";
import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";
import { posGateway } from "@/features/pos/logic/api/posGateway";
import { workbenchCoreGateway } from "@/features/workbench-core/logic/api/workbenchCoreGateway";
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

const INVENTORY_IDS = new Set(["inventory", "branchInventory", "stockAlerts", "transferHub", "faultyOps", "bodProcurement", "bodFaulty", "outboundQueue", "inboundQueue", "transferCreate", "transferHistory", "stocktake", "repairs"]);
const POS_IDS = new Set(["sales", "checkout", "orders"]);
const CUSTOMER_IDS = new Set(["customers", "onlineOrders", "tickets", "warranty"]);
const ADMIN_IDS = new Set(["users", "roles", "logs", "audit", "branches", "employees", "team"]);
const BOD_IDS = new Set(["partners", "campaigns", "leads", "contracts", "performance"]);
const TECH_IDS = new Set(["quality", "diagnostics", "handover"]);

function getLoadGroups(activeId) {
  if (activeId === "overview") return [];
  if (activeId === "reports") return ["pos", "customer"];
  if (activeId === "operations") return ["inventory", "procurement"];
  if (activeId === "approvals") return ["inventory", "procurement"];
  if (activeId === "branch" || activeId === "staff") return ["admin", "pos"];
  const groups = [];
  if (INVENTORY_IDS.has(activeId)) groups.push("inventory", "procurement");
  if (POS_IDS.has(activeId)) groups.push("inventory", "pos", "customer");
  if (CUSTOMER_IDS.has(activeId)) groups.push("customer", "pos");
  if (ADMIN_IDS.has(activeId)) groups.push("admin");
  if (BOD_IDS.has(activeId)) groups.push("bod");
  if (TECH_IDS.has(activeId)) groups.push("tech", "inventory");
  return [...new Set(groups)];
}

function registerLoadGroup(group, context) {
  if (group === "core") registerCoreLoadTasks(context);
  if (group === "inventory") registerInventoryLoadTasks(context);
  if (group === "procurement") registerProcurementLoadTasks(context);
  if (group === "pos") registerPosLoadTasks(context);
  if (group === "customer") registerCustomerCareLoadTasks(context);
  if (group === "admin") registerAdminLoadTasks(context);
  if (group === "bod") registerBodLoadTasks(context);
  if (group === "tech") registerTechLoadTasks(context);
}

export default function useWorkbenchInitialLoad({
  activeId,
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
  const loadedGroupsRef = useRef(new Set());
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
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
        const context = {
          auditLogPage,
          can,
          capabilities,
          isMounted: () => isMountedRef.current,
          queueTask,
          state,
        };
        const requestedGroups = ["core", ...getLoadGroups(activeId)];
        const pendingGroups = requestedGroups.filter((group) => {
          const cacheKey = group === "admin" && ["logs", "audit"].includes(activeId)
            ? `${group}:${auditLogPage}`
            : group;
          if (loadedGroupsRef.current.has(cacheKey)) return false;
          loadedGroupsRef.current.add(cacheKey);
          return true;
        });
        pendingGroups.forEach((group) => registerLoadGroup(group, context));

        // Do not hold every role behind the slowest peripheral endpoint.
        // Requests continue in parallel and hydrate each section as they land.
        if (isMountedRef.current) setInitialLoading(false);
        await Promise.all(tasks);

        if (isMountedRef.current && failedLoads.length) {
          const firstFailure = failedLoads[0];
          const suffix = failedLoads.length > 1 ? ` và ${failedLoads.length - 1} nguồn khác` : "";
          setError(`Không thể tải ${firstFailure.label}${suffix}. Các chức năng còn lại vẫn có thể tiếp tục dùng.`);
        }
      } catch (error) {
        if (isMountedRef.current) setError(error?.message || "Không thể tải dữ liệu workbench.");
      } finally {
        if (isMountedRef.current) {
          hasCompletedInitialLoadRef.current = true;
          setInitialLoading(false);
        }
      }
    }

    void loadData();
    return undefined;
  }, [
    activeId,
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
    const shouldRefreshNotifications = can("notification.read") || can("pos.sale.create") || can("customer.read") || can("repair.read") || can("workflow.approve") || can("user.read");
    if (!shouldRefreshPos && !shouldRefreshPickRequests && !shouldRefreshInventory && !shouldRefreshInventoryHistory && !shouldRefreshFaultyProducts && !shouldRefreshNotifications) return undefined;

    const refreshLiveQueues = async () => {
      try {
        const tasks = [];
        if (shouldRefreshPos) {
          tasks.push(posGateway.listPosOrders().then((data) => setPosOrders(normalizeWorkbenchData(data || []))));
        }
        if (shouldRefreshPickRequests) {
          tasks.push(inventoryGateway.listWarehousePickRequests().then((data) => setPickRequests(normalizeWorkbenchData(data || []))));
        }
        if (shouldRefreshNotifications) {
          tasks.push(workbenchCoreGateway.listNotifications().then((data) => setNotifications(normalizeWorkbenchData(data || []))));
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
  }, [can, setFaultyProducts, setInventory, setInventoryHistory, setNotifications, setPickRequests, setPosOrders]);
}
