import { useMemo } from "react";
import { collectAssignedBranchIds } from "../model/branchScope";
import {
  getOperationsBranchRevenueRows,
  getOperationsOrderStatusRows,
  getSupervisorEmployeeSalesRows,
  getSupervisorOrderStatusRows,
} from "@/features/workbench/sections/reports/model/analyticsSelectors";
import {
  getOperationsBranchInventoryRows,
  getOperationsSlowMovingRows,
  getOperationsTransferAvailabilityRows,
} from "@/features/workbench/sections/operations/model/operationsInventorySelectors";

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
    if (!canUseSupervisorViews || !assignedBranchIds.length) return [];
    return transfers.filter((item) => {
      const fromBranchId = String(item.fromWarehouse?.branch?.id || item.fromWarehouse?.branchId || "");
      const toBranchId = String(item.toWarehouse?.branch?.id || item.toWarehouse?.branchId || "");
      const status = String(item.status || "").toUpperCase();
      return assignedBranchIds.includes(fromBranchId)
        || (assignedBranchIds.includes(toBranchId) && ["IN_TRANSIT", "DESTINATION_RECEIVING", "DISCREPANCY_REPORTED"].includes(status));
    });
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
    supervisorEmployeeSalesRows,
    supervisorOrderStatusRows,
    supervisorTransferRows,
    warehouseTransferHistoryRows,
  };
}
