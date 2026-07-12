import { useEffect } from "react";
import { permissionsApi } from "@/features/permissions/api/permissionsApi";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import bodApi from "@/features/workbench/api/bodApi";
import techApi from "@/features/workbench/api/techApi";
import { normalizeWorkbenchData } from "@/features/workbench/utils/workbenchShared";
import { normalizeImportReceiptsResponse } from "@/features/workbench/utils/productSupplierHelpers";

export default function useWorkbenchInitialLoad({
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
  setAppointments,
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
  setInventory,
  setInventoryHistory,
  setLeads,
  setLoading,
  setNotifications,
  setOnlineOrders,
  setPartners,
  setParts,
  setPickRequests,
  setPosOrders,
  setProcurementRequests,
  setRoles,
  setShifts,
  setStocktakings,
  setSuppliers,
  setTransfers,
  setUsers,
  setOverview,
  setWarehouses,
}) {
  useEffect(() => {
    let mounted = true;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const tasks = [];
        const failedLoads = [];
        const queueTask = (label, taskFactory) => {
          tasks.push(
            Promise.resolve()
              .then(taskFactory)
              .catch((nextError) => {
                failedLoads.push({
                  label,
                  message: nextError?.message || "Không thể tải dữ liệu.",
                });
              }),
          );
        };

        if (can("inventory.read") || can("analytics.read") || can("pos.sale.create") || can("repair.read") || can("user.read") || can("branch.read") || can("customer.read")) {
          queueTask("tổng quan", () => workbenchApi.getOverview().then((data) => mounted && setOverview(normalizeWorkbenchData(data))));
          queueTask("chi nhánh", () => workbenchApi.listBranches().then((data) => mounted && setBranches(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.read") || can("stocktake.read") || can("workflow.approve")) {
          queueTask("kho", () => workbenchApi.listWarehouses().then((data) => mounted && setWarehouses(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.read") || can("pos.sale.create")) {
          queueTask("tồn kho", () => workbenchApi.listInventory().then((data) => mounted && setInventory(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.read") || can("inventory.outbound.create") || can("inventory.inbound.create")) {
          queueTask("lịch sử tồn kho", () => workbenchApi.listInventoryHistory().then((data) => mounted && setInventoryHistory(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.read")) {
          queueTask("transfer", () => workbenchApi.listTransfers().then((data) => mounted && setTransfers(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.outbound.create")) {
          queueTask("yêu cầu lấy hàng", () => workbenchApi.listWarehousePickRequests().then((data) => mounted && setPickRequests(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.inbound.create") || can("workflow.approve")) {
          queueTask("phiếu nhập", () =>
            workbenchApi.listImportReceipts().then((data) => {
              if (!mounted) return;
              const normalized = normalizeWorkbenchData(normalizeImportReceiptsResponse(data));
              setImportReceipts(normalized.items);
              setSuppliers(normalized.suppliers);
            }),
          );
        }

        if (can("stocktake.read") || can("workflow.approve")) {
          queueTask("kiểm kê", () => workbenchApi.listStocktakings().then((data) => mounted && setStocktakings(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.inbound.create") || can("workflow.approve") || can("inventory.read")) {
          queueTask("yêu cầu nhập hàng", () => workbenchApi.listProcurementRequests().then((data) => mounted && setProcurementRequests(normalizeWorkbenchData(data || []))));
        }

        if (can("repair.read") || can("workflow.approve") || canUseOperationsViews || canUseBodViews || canUseTechViews) {
          queueTask("hàng lỗi", () => workbenchApi.listFaultyProducts().then((data) => mounted && setFaultyProducts(normalizeWorkbenchData(data || []))));
        }

        if (can("pos.sale.create") || can("pos.sale.read") || can("user.read")) {
          queueTask("ca làm việc", () => workbenchApi.listShifts().then((data) => mounted && setShifts(normalizeWorkbenchData(data || []))));
        }

        if (can("pos.sale.create") || can("pos.sale.read") || can("analytics.read")) {
          queueTask("đơn POS", () => workbenchApi.listPosOrders().then((data) => mounted && setPosOrders(normalizeWorkbenchData(data || []))));
        }

        if (can("customer.read") || can("pos.sale.create")) {
          queueTask("khách hàng", () =>
            workbenchApi
              .listCustomers()
              .then((data) => mounted && setCustomers(normalizeWorkbenchData(data || [])))
              .catch(() => mounted && setCustomers([])),
          );
        }

        if (can("customer.read") || can("user.read") || can("workflow.approve")) {
          queueTask("đơn online", () => workbenchApi.listOnlineOrders().then((data) => mounted && setOnlineOrders(normalizeWorkbenchData(data || []))));
        }

        if (canUseServiceViews || can("repair.read") || can("pos.sale.create") || can("workflow.approve")) {
          queueTask("ticket khách hàng", () =>
            workbenchApi
              .listCustomerTickets()
              .then((data) => mounted && setCustomerTickets(normalizeWorkbenchData(data || [])))
              .catch(() => mounted && setCustomerTickets([])),
          );
        }

        if (can("pos.sale.create") || can("customer.read") || can("repair.read") || can("workflow.approve") || can("user.read")) {
          queueTask("thông báo", () =>
            workbenchApi
              .listNotifications()
              .then((data) => mounted && setNotifications(normalizeWorkbenchData(data || [])))
              .catch(() => mounted && setNotifications([])),
          );
        }

        if (can("user.read")) {
          queueTask("người dùng", () => permissionsApi.listUsers({ scope: "backoffice" }).then((data) => mounted && setUsers(normalizeWorkbenchData(data || []))));
        }

        if (can("role.read") || can("user.update")) {
          queueTask("role", () => permissionsApi.listRoles().then((data) => mounted && setRoles(normalizeWorkbenchData(data || []))));
        }

        if (can("audit_log.read")) {
          queueTask("audit log", () =>
            permissionsApi.listAuditLogs({ limit: 12, page: auditLogPage }).then((data) => {
              if (!mounted) return;
              setAuditLogs(data.items || []);
              setAuditLogPagination(data.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 });
            }),
          );
        }

        if (canUseBodViews && (canReadPartners || canReadCampaigns || canReadLeads || canReadContracts || canReadAnalytics)) {
          queueTask("đối tác", () => bodApi.getPartners().then((data) => mounted && setPartners(data || [])));
          queueTask("chiến dịch", () => bodApi.getCampaigns().then((data) => mounted && setCampaigns(data || [])));
          queueTask("leads", () => bodApi.getLeads().then((data) => mounted && setLeads(data || [])));
          queueTask("hợp đồng", () => bodApi.getContracts().then((data) => mounted && setContracts(data || [])));
          queueTask("hiệu suất", () => bodApi.getPerformanceSummary().then((data) => mounted && setBodSummary(data || null)));
        }

        if (can("repair.read")) {
          queueTask("lịch hẹn kỹ thuật", () => techApi.getAppointments().then((data) => mounted && setAppointments(data || [])));
          queueTask("chẩn đoán kỹ thuật", () => techApi.getDiagnostics().then((data) => mounted && setDiagnostics(data || [])));
        }

        if (can("repair.part.read")) {
          queueTask("linh kiện", () => techApi.getParts().then((data) => mounted && setParts(data || [])));
        }

        await Promise.all(tasks);
        if (mounted && failedLoads.length) {
          const firstFailure = failedLoads[0];
          const suffix = failedLoads.length > 1 ? ` và ${failedLoads.length - 1} nguồn khác` : "";
          setError(`Không thể tải ${firstFailure.label}${suffix}. Các chức năng còn lại vẫn có thể tiếp tục dùng.`);
        }
      } catch (nextError) {
        if (mounted) setError(nextError.message);
      } finally {
        if (mounted) setLoading(false);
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
    setAppointments,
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
    setInventory,
    setInventoryHistory,
    setLeads,
    setLoading,
    setNotifications,
    setOnlineOrders,
    setOverview,
    setPartners,
    setParts,
    setPickRequests,
    setPosOrders,
    setProcurementRequests,
    setRoles,
    setShifts,
    setStocktakings,
    setSuppliers,
    setTransfers,
    setUsers,
    setWarehouses,
  ]);

  useEffect(() => {
    const shouldRefreshPos = can("pos.sale.create") || can("pos.sale.read");
    const shouldRefreshPickRequests = can("inventory.outbound.create");
    if (!shouldRefreshPos && !shouldRefreshPickRequests) return undefined;

    const timer = window.setInterval(async () => {
      try {
        const tasks = [];
        if (shouldRefreshPos) {
          tasks.push(workbenchApi.listPosOrders().then((data) => setPosOrders(normalizeWorkbenchData(data || []))));
        }
        if (shouldRefreshPickRequests) {
          tasks.push(workbenchApi.listWarehousePickRequests().then((data) => setPickRequests(normalizeWorkbenchData(data || []))));
        }
        await Promise.all(tasks);
      } catch {
        // Background refresh should not interrupt the active workflow.
      }
    }, 10000);

    return () => window.clearInterval(timer);
  }, [can, setPickRequests, setPosOrders]);
}
