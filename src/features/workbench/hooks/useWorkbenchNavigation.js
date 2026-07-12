import { useMemo } from "react";
import { formatCountBadge } from "@/features/workbench/utils/workbenchShared";

export default function useWorkbenchNavigation({
  items,
  canUseBodViews,
  canUseOperationsViews,
  canUseWarehouseViews,
  transfers,
  procurementRequests,
  lowStockCount,
  operationsFaultyCount,
  notifications,
  importReceiptCount,
  pendingPickCount,
}) {
  const itemsWithMeta = useMemo(() => {
    if (canUseBodViews) {
      const pendingProcurementCount = procurementRequests.filter(
        (row) => String(row.status || "") === "WAITING_BOD_APPROVAL",
      ).length;

      return items.map((item) => {
        let badge = "";
        if (item.id === "operations") badge = formatCountBadge(pendingProcurementCount + operationsFaultyCount);
        if (item.id === "bodProcurement") badge = formatCountBadge(procurementRequests.length);
        if (item.id === "bodImports") badge = formatCountBadge(importReceiptCount);
        if (item.id === "bodFaulty") badge = formatCountBadge(operationsFaultyCount);
        if (item.id === "approvals") badge = formatCountBadge(pendingProcurementCount);
        return badge ? { ...item, badge } : item;
      });
    }

    if (!canUseOperationsViews) return items;

    const pendingTransferCount = transfers.filter((row) => String(row.status || "") === "APPROVED").length;
    const pendingProcurementCount = procurementRequests.filter((row) =>
      ["SUPERVISOR_APPROVED", "OPS_REVIEWING"].includes(String(row.status || "")),
    ).length;
    const unreadNotificationCount = notifications.filter(
      (item) => !item.readAt && item.isRead !== true,
    ).length;

    return items.map((item) => {
      let badge = "";
      if (item.id === "stockAlerts") badge = formatCountBadge(lowStockCount);
      if (item.id === "transferHub") badge = formatCountBadge(pendingTransferCount);
      if (item.id === "procurementOps") badge = formatCountBadge(pendingProcurementCount);
      if (item.id === "faultyOps") badge = formatCountBadge(operationsFaultyCount);
      if (item.id === "approvals") badge = formatCountBadge(pendingTransferCount + pendingProcurementCount + unreadNotificationCount);
      return badge ? { ...item, badge } : item;
    });
  }, [
    canUseBodViews,
    canUseOperationsViews,
    importReceiptCount,
    items,
    lowStockCount,
    notifications,
    operationsFaultyCount,
    procurementRequests,
    transfers,
  ]);

  return useMemo(() => {
    if (!canUseWarehouseViews) return itemsWithMeta;

    return itemsWithMeta.map((item) => item.id === "outboundQueue"
      ? { ...item, badge: formatCountBadge(pendingPickCount) }
      : item);
  }, [canUseWarehouseViews, itemsWithMeta, pendingPickCount]);
}
