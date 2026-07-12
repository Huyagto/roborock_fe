import { useMemo } from "react";
import { collectAssignedBranchIds } from "@/features/workbench/utils/productSupplierHelpers";
import {
  buildRevenuePeriodRows,
  getOperationsBranchInventoryRows,
  getOperationsBranchRevenueRows,
  getOperationsOrderStatusRows,
  getOperationsSlowMovingRows,
  getOperationsTransferAvailabilityRows,
  getReportRevenueSourceOrders,
  getSupervisorEmployeeSalesRows,
  getSupervisorOrderStatusRows,
} from "@/features/workbench/view-models";

export default function useWorkbenchAnalytics({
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
  transferProductId,
  transfers,
  user,
}) {
  const assignedBranchIds = useMemo(
    () => collectAssignedBranchIds(user, currentWorkbenchBranchId),
    [currentWorkbenchBranchId, user],
  );
  const branchPosOrders = useMemo(
    () => (canUseSupervisorViews ? posOrders : myPosOrders),
    [canUseSupervisorViews, myPosOrders, posOrders],
  );
  const supervisorOrderStatusRows = useMemo(
    () => getSupervisorOrderStatusRows({ canUseSupervisorViews, posOrders, onlineOrders }),
    [canUseSupervisorViews, onlineOrders, posOrders],
  );
  const supervisorEmployeeSalesRows = useMemo(
    () => getSupervisorEmployeeSalesRows({ canUseSupervisorViews, posOrders }),
    [canUseSupervisorViews, posOrders],
  );
  const supervisorTransferRows = useMemo(() => {
    if (!canUseSupervisorViews || !assignedBranchIds.length) return transfers;
    return transfers.filter((item) => (
      assignedBranchIds.includes(String(item.fromWarehouse?.branch?.id || item.fromWarehouse?.branchId || ""))
      || assignedBranchIds.includes(String(item.toWarehouse?.branch?.id || item.toWarehouse?.branchId || ""))
    ));
  }, [assignedBranchIds, canUseSupervisorViews, transfers]);
  const warehouseTransferHistoryRows = useMemo(() => {
    if (!canUseWarehouseViews) return transfers;
    const scoped = !assignedBranchIds.length ? transfers : transfers.filter((item) => {
      const fromBranchId = String(item.fromWarehouse?.branch?.id || item.fromWarehouse?.branchId || "");
      const toBranchId = String(item.toWarehouse?.branch?.id || item.toWarehouse?.branchId || "");
      return assignedBranchIds.includes(fromBranchId) || assignedBranchIds.includes(toBranchId);
    });
    return scoped.filter((item) => !["PENDING", "PENDING_SUPERVISOR_APPROVAL", "WAITING_SUPERVISOR_APPROVAL"].includes(String(item.status || "").toUpperCase()));
  }, [assignedBranchIds, canUseWarehouseViews, transfers]);
  const operationsOrderStatusRows = useMemo(
    () => getOperationsOrderStatusRows({ isExecutiveWorkbench, posOrders, onlineOrders }),
    [isExecutiveWorkbench, onlineOrders, posOrders],
  );
  const operationsBranchRevenueRows = useMemo(
    () => getOperationsBranchRevenueRows({ isExecutiveWorkbench, branches, posOrders, onlineOrders }),
    [branches, isExecutiveWorkbench, onlineOrders, posOrders],
  );
  const reportRevenueSourceOrders = useMemo(
    () => getReportRevenueSourceOrders({ posOrders, onlineOrders }),
    [onlineOrders, posOrders],
  );
  const reportRevenueByDayRows = useMemo(
    () => buildRevenuePeriodRows(reportRevenueSourceOrders, "day").slice(0, 14),
    [reportRevenueSourceOrders],
  );
  const reportRevenueByMonthRows = useMemo(
    () => buildRevenuePeriodRows(reportRevenueSourceOrders, "month").slice(0, 12),
    [reportRevenueSourceOrders],
  );
  const reportRevenueByYearRows = useMemo(
    () => buildRevenuePeriodRows(reportRevenueSourceOrders, "year"),
    [reportRevenueSourceOrders],
  );
  const operationsBranchInventoryRows = useMemo(
    () => getOperationsBranchInventoryRows({ isExecutiveWorkbench, inventory }),
    [inventory, isExecutiveWorkbench],
  );
  const operationsSlowMovingRows = useMemo(
    () => getOperationsSlowMovingRows({ isExecutiveWorkbench, inventorySummaryRows }),
    [inventorySummaryRows, isExecutiveWorkbench],
  );
  const operationsTransferAvailabilityRows = useMemo(
    () => getOperationsTransferAvailabilityRows({ isExecutiveWorkbench, inventory, productId: transferProductId }),
    [inventory, isExecutiveWorkbench, transferProductId],
  );

  return {
    assignedBranchIds,
    branchPosOrders,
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
  };
}
