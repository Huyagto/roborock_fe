import { useCallback, useMemo } from "react";
import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";
import { procurementGateway } from "@/features/procurement/logic/api/procurementGateway";
import {
  workbenchCoreGateway,
} from "@/features/workbench-core/logic/api/workbenchCoreGateway";
import { normalizeWorkbenchData } from "@/shared/lib/normalizeOperationalData";
import { reportingGateway } from "@/features/reporting/logic/api/reportingGateway";

export default function useOperationsApprovals({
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
}) {
  const unreadNotificationsCount = useMemo(() => {
    return notifications.filter((item) => !item.readAt && item.status !== "READ" && item.isRead !== true).length;
  }, [notifications]);

  const pendingStocktakingApprovals = useMemo(() => {
    if (!canUseSupervisorViews || !currentWorkbenchBranchId) return [];

    return stocktakings.filter((item) => {
      const status = String(item.status || "").toUpperCase();
      const branchId = String(item.warehouse?.branch?.id || item.warehouse?.branchId || "");
      return ["SUBMITTED", "STORE_REVIEWING"].includes(status)
        && branchId === String(currentWorkbenchBranchId);
    });
  }, [canUseSupervisorViews, currentWorkbenchBranchId, stocktakings]);

  const operationsProcurementRows = useMemo(() => {
    if (!isExecutiveWorkbench) return [];
    return procurementRequests
      .filter((item) => !["COMPLETED", "REJECTED", "CANCELLED"].includes(String(item.status || "")))
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  }, [isExecutiveWorkbench, procurementRequests]);

  const operationsFaultyRows = useMemo(() => {
    if (!isExecutiveWorkbench) return [];
    return faultyProducts
      .slice()
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  }, [faultyProducts, isExecutiveWorkbench]);

  const markNotificationRead = useCallback(async (id) => {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await workbenchCoreGateway.markNotificationRead(id);
      setNotifications((current) => current.map((item) => (
        Number(item.id) === Number(id)
          ? { ...item, readAt: new Date().toISOString(), status: "READ", isRead: true }
          : item
      )));
      setMessage("Đã đánh dấu thông báo là đã đọc.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }, [setError, setLoading, setMessage, setNotifications]);

  const markAllNotificationsRead = useCallback(async () => {
    setLoading(true); setMessage(""); setError("");
    try {
      await workbenchCoreGateway.markAllNotificationsRead();
      const readAt = new Date().toISOString();
      setNotifications((current) => current.map((item) => ({ ...item, readAt, status: "READ", isRead: true })));
      setMessage("Đã đánh dấu tất cả thông báo là đã đọc.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }, [setError, setLoading, setMessage, setNotifications]);

  const approveStocktakingReport = useCallback(async (id, currentStatus = "SUBMITTED") => {
    if (!can("workflow.approve")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const targetStatus = currentStatus === "SUBMITTED" ? "STORE_REVIEWING" : currentStatus === "STORE_REVIEWING" ? "CONFIRMED" : "POSTED";
      const updated = normalizeWorkbenchData(await inventoryGateway.updateStocktakingStatus(id, { status: targetStatus }));
      setStocktakings((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(targetStatus === "POSTED" ? `Đã post điều chỉnh tồn từ kiểm kê #${id}.` : `Đã chuyển kiểm kê #${id} sang ${targetStatus}.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }, [can, setError, setLoading, setMessage, setStocktakings]);

  const submitBranchReport = useCallback(async () => {
    if (!canUseSupervisorViews) return false;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const report = normalizeWorkbenchData(
        await reportingGateway.sendBranchReport({
          note: branchReportNote.trim(),
        }),
      );
      setBranchReportNote("");
      setMessage(`Đã gửi báo cáo chi nhánh ${report?.branch?.name || branches[0]?.name || ""} lên Operations Manager.`);
      return true;
    } catch (nextError) {
      setError(nextError.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [branchReportNote, branches, canUseSupervisorViews, setBranchReportNote, setError, setLoading, setMessage]);

  const updateProcurementStatusAction = useCallback(async (id, status, successMessage, evidence = null) => {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const workflowEvidence = evidence || (status === "WAITING_BOD_APPROVAL" ? { sourcingDecision: "NO_SUFFICIENT_INTERNAL_STOCK", shortageRequestIds: [] } : {});
      const updated = normalizeWorkbenchData(await procurementGateway.updateProcurementRequestStatus(id, { status, ...workflowEvidence }));
      setProcurementRequests((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(successMessage);
      return true;
    } catch (nextError) {
      setError(nextError.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [setError, setLoading, setMessage, setProcurementRequests]);

  const createProcurementInternalTransferAction = useCallback(async (id, sourceWarehouseId) => {
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const result = normalizeWorkbenchData(await procurementGateway.createProcurementInternalTransfer(id, { sourceWarehouseId }));
      setProcurementRequests((current) => current.map((item) => (
        Number(item.id) === Number(result.procurementRequest.id) ? result.procurementRequest : item
      )));
      setTransfers((current) => [result.transfer, ...current]);
      setMessage(`Đã tạo yêu cầu chuyển kho #${result.transfer.id} từ yêu cầu nhập #${id}.`);
      return true;
    } catch (nextError) {
      setError(nextError.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [setError, setLoading, setMessage, setProcurementRequests, setTransfers]);

  const updateFaultyStatus = useCallback(async (id, status) => {
    if (!can("repair.update") && !can("after_sales.receive")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = normalizeWorkbenchData(await inventoryGateway.updateFaultyStatus(id, { status }));
      setFaultyProducts((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setMessage("Đã cập nhật trạng thái phiếu lỗi.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }, [can, setError, setFaultyProducts, setLoading, setMessage]);

  const submitOpsFaultyEscalation = useCallback(async () => {
    if (!isExecutiveWorkbench) return;
    if (!opsFaultyEscalation.faultyProductId) {
      setError("Vui lòng chọn case hàng lỗi cần gửi lên BOD.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      await inventoryGateway.escalateFaultyProduct({
        faultyProductId: Number(opsFaultyEscalation.faultyProductId),
        note: opsFaultyEscalation.note.trim(),
      });
      setOpsFaultyEscalation({ faultyProductId: "", note: "" });
      setMessage(`Đã gửi yêu cầu xử lý hàng lỗi #${opsFaultyEscalation.faultyProductId} lên BOD.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }, [isExecutiveWorkbench, opsFaultyEscalation, setError, setLoading, setMessage, setOpsFaultyEscalation]);

  return {
    unreadNotificationsCount,
    pendingStocktakingApprovals,
    operationsProcurementRows,
    operationsFaultyRows,
    markNotificationRead,
    markAllNotificationsRead,
    approveStocktakingReport,
    submitBranchReport,
    updateProcurementStatusAction,
    createProcurementInternalTransferAction,
    updateFaultyStatus,
    submitOpsFaultyEscalation,
  };
}
