import { MetricGrid, PaginationControls, Table } from "@/features/workbench/components/WorkbenchPrimitives";
import BodOperationsSection from "@/features/workbench/sections/bod/BodOperationsSection";
import OperationsFaultySection from "@/features/workbench/sections/operations/OperationsFaultySection";
import OperationsOverviewSection from "@/features/workbench/sections/operations/OperationsOverviewSection";
import OperationsStockAlertsSection from "@/features/workbench/sections/operations/OperationsStockAlertsSection";
import OperationsSupplySection from "@/features/workbench/sections/operations/OperationsSupplySection";

export const EXECUTIVE_SECTION_IDS = new Set([
  "operations",
  "stockAlerts",
  "transferHub",
  "faultyOps",
  "bodProcurement",
  "bodFaulty",
]);

export default function ExecutiveWorkbenchRenderer(props) {
  const { activeId, canUseBodViews, canUseOperationsViews } = props;

  if (activeId === "operations" && canUseOperationsViews && !canUseBodViews) {
    return <OperationsOverviewSection activeId="overview" overview={props.overview} MetricGrid={MetricGrid} operationsBranchRevenueRows={props.operationsBranchRevenueRows} operationsOrderStatusRows={props.operationsOrderStatusRows} transfers={props.transfers} notifications={props.notifications} setActiveId={props.setActiveId} formatCountBadge={props.formatCountBadge} lowStockRows={props.lowStockRows} operationsSlowMovingRows={props.operationsSlowMovingRows} operationsProcurementRows={props.operationsProcurementRows} money={props.money} Table={Table} PaginationControls={PaginationControls} posOrders={props.posOrders} onlineOrders={props.onlineOrders} />;
  }

  if (activeId === "stockAlerts" && canUseOperationsViews && !canUseBodViews) {
    return <OperationsStockAlertsSection lowStockRows={props.lowStockRows} operationsSlowMovingRows={props.operationsSlowMovingRows} Table={Table} dateTime={props.dateTime} />;
  }

  if (activeId === "transferHub" && canUseOperationsViews && !canUseBodViews) {
    return <OperationsSupplySection operationsProcurementRows={props.operationsProcurementRows} transfers={props.transfers} loading={props.loading} Table={Table} PaginationControls={PaginationControls} dateTime={props.dateTime} updateTransferStatus={props.updateTransferStatus} updateProcurementStatusAction={props.updateProcurementStatusAction} createProcurementInternalTransferAction={props.createProcurementInternalTransferAction} />;
  }

  if (activeId === "faultyOps" && canUseOperationsViews && !canUseBodViews) {
    return <OperationsFaultySection opsFaultyEscalation={props.opsFaultyEscalation} setOpsFaultyEscalation={props.setOpsFaultyEscalation} operationsFaultyRows={props.operationsFaultyRows} submitOpsFaultyEscalation={props.submitOpsFaultyEscalation} loading={props.loading} Table={Table} dateTime={props.dateTime} />;
  }

  if (["bodProcurement", "bodFaulty"].includes(activeId) && canUseBodViews) {
    const section = { bodProcurement: "procurement", bodFaulty: "faulty" }[activeId];
    return <BodOperationsSection section={section} setActiveId={props.setActiveId} formatCountBadge={props.formatCountBadge} importForm={props.importForm} setImportForm={props.setImportForm} warehouses={props.warehouses} procurementProductOptions={props.procurementProductOptions} procurementProductOptionMap={props.procurementProductOptionMap} submitProcurementRequest={props.submitProcurementRequest} loading={props.loading} procurementRequests={props.procurementRequests} Table={Table} dateTime={props.dateTime} importReceipts={props.importReceipts} operationsFaultyRows={props.operationsFaultyRows} updateFaultyStatus={props.updateFaultyStatus} />;
  }

  return null;
}
