import { useCallback, useMemo } from "react";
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
  pendingPickCount,
  notifications,
}) {
  const unreadNotificationCount = useMemo(
    () => notifications.filter((item) => !item?.readAt && item?.isRead !== true && item?.status !== "READ").length,
    [notifications],
  );
  const withNotificationBadge = useCallback((sourceItems) => sourceItems.map((item) => item.id === "notifications"
    ? { ...item, badge: formatCountBadge(unreadNotificationCount) }
    : item), [unreadNotificationCount]);

  const itemsWithMeta = useMemo(() => {
    if (canUseBodViews) {
      const pendingProcurementCount = procurementRequests.filter(
        (row) => String(row.status || "") === "WAITING_BOD_APPROVAL",
      ).length;

      return withNotificationBadge(items.map((item) => {
        let badge = "";
        if (item.id === "operations") badge = formatCountBadge(pendingProcurementCount + operationsFaultyCount);
        if (item.id === "bodProcurement") badge = formatCountBadge(procurementRequests.length);
        if (item.id === "bodFaulty") badge = formatCountBadge(operationsFaultyCount);
        if (item.id === "approvals") badge = formatCountBadge(pendingProcurementCount);
        return badge ? { ...item, badge } : item;
      }));
    }

    if (!canUseOperationsViews) return withNotificationBadge(items);

    const pendingTransferCount = transfers.filter((row) => String(row.status || "") === "APPROVED").length;
    const pendingProcurementCount = procurementRequests.filter((row) =>
      ["SUPERVISOR_APPROVED", "OPS_REVIEWING"].includes(String(row.status || "")),
    ).length;
    return withNotificationBadge(items.map((item) => {
      let badge = "";
      if (item.id === "stockAlerts") badge = formatCountBadge(lowStockCount);
      if (item.id === "transferHub") badge = formatCountBadge(pendingTransferCount);
      if (item.id === "procurementOps") badge = formatCountBadge(pendingProcurementCount);
      if (item.id === "faultyOps") badge = formatCountBadge(operationsFaultyCount);
      return badge ? { ...item, badge } : item;
    }));
  }, [
    canUseBodViews,
    canUseOperationsViews,
    items,
    lowStockCount,
    operationsFaultyCount,
    procurementRequests,
    transfers,
    withNotificationBadge,
  ]);

  return useMemo(() => {
    if (!canUseWarehouseViews) return itemsWithMeta;

    return itemsWithMeta.map((item) => item.id === "outboundQueue"
      ? { ...item, badge: formatCountBadge(pendingPickCount) }
      : item);
  }, [canUseWarehouseViews, itemsWithMeta, pendingPickCount]);
}
