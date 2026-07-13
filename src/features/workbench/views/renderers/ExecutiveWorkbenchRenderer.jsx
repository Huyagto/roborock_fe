import { MetricGrid, PaginationControls, Table } from "@/features/workbench/components/WorkbenchPrimitives";
import BodOperationsSection from "@/features/workbench/sections/bod/BodOperationsSection";
import BodOverviewSection from "@/features/workbench/sections/bod/BodOverviewSection";
import OperationsFaultySection from "@/features/workbench/sections/operations/OperationsFaultySection";
import OperationsOverviewSection from "@/features/workbench/sections/operations/OperationsOverviewSection";
import OperationsProcurementSection from "@/features/workbench/sections/operations/OperationsProcurementSection";
import OperationsStockAlertsSection from "@/features/workbench/sections/operations/OperationsStockAlertsSection";
import OperationsTransferHubSection from "@/features/workbench/sections/operations/OperationsTransferHubSection";

export const EXECUTIVE_SECTION_IDS = new Set([
  "operations",
  "stockAlerts",
  "transferHub",
  "procurementOps",
  "faultyOps",
  "bodProcurement",
  "bodFaulty",
]);

export default function ExecutiveWorkbenchRenderer(props) {
  const { activeId, canUseBodViews, canUseOperationsViews } = props;

  if (activeId === "operations" && canUseOperationsViews && !canUseBodViews) {
    return <OperationsOverviewSection activeId="overview" overview={props.overview} MetricGrid={MetricGrid} operationsBranchRevenueRows={props.operationsBranchRevenueRows} operationsOrderStatusRows={props.operationsOrderStatusRows} transfers={props.transfers} notifications={props.notifications} setActiveId={props.setActiveId} formatCountBadge={props.formatCountBadge} lowStockRows={props.lowStockRows} operationsSlowMovingRows={props.operationsSlowMovingRows} operationsProcurementRows={props.operationsProcurementRows} money={props.money} Table={Table} PaginationControls={PaginationControls} reportRevenueByDayRows={props.reportRevenueByDayRows} reportRevenueByMonthRows={props.reportRevenueByMonthRows} reportRevenueByYearRows={props.reportRevenueByYearRows} />;
  }

  if (activeId === "stockAlerts" && canUseOperationsViews && !canUseBodViews) {
    return <OperationsStockAlertsSection lowStockRows={props.lowStockRows} operationsSlowMovingRows={props.operationsSlowMovingRows} Table={Table} dateTime={props.dateTime} />;
  }

  if (activeId === "transferHub" && canUseOperationsViews && !canUseBodViews) {
    return <OperationsTransferHubSection transfers={props.transfers} transferForm={props.transferForm} setTransferForm={props.setTransferForm} warehouses={props.warehouses} transferDestinationWarehouses={props.transferDestinationWarehouses} transferSourceProductOptions={props.transferSourceProductOptions} transferSourceProductOptionMap={props.transferSourceProductOptionMap} submitTransfer={props.submitTransfer} loading={props.loading} operationsTransferAvailabilityRows={props.operationsTransferAvailabilityRows} Table={Table} PaginationControls={PaginationControls} dateTime={props.dateTime} updateTransferStatus={props.updateTransferStatus} addTransferItem={props.addTransferItem} removeTransferItem={props.removeTransferItem} updateTransferItem={props.updateTransferItem} />;
  }

  if (activeId === "procurementOps" && canUseOperationsViews && !canUseBodViews) {
    return <OperationsProcurementSection operationsProcurementRows={props.operationsProcurementRows} Table={Table} loading={props.loading} updateProcurementStatusAction={props.updateProcurementStatusAction} importForm={props.importForm} setImportForm={props.setImportForm} warehouses={props.warehouses} procurementProductOptions={props.procurementProductOptions} procurementProductOptionMap={props.procurementProductOptionMap} submitProcurementRequest={props.submitProcurementRequest} addImportItem={props.addImportItem} removeImportItem={props.removeImportItem} updateImportItem={props.updateImportItem} />;
  }

  if (activeId === "faultyOps" && canUseOperationsViews && !canUseBodViews) {
    return <OperationsFaultySection opsFaultyEscalation={props.opsFaultyEscalation} setOpsFaultyEscalation={props.setOpsFaultyEscalation} operationsFaultyRows={props.operationsFaultyRows} submitOpsFaultyEscalation={props.submitOpsFaultyEscalation} loading={props.loading} Table={Table} dateTime={props.dateTime} />;
  }

  if (activeId === "operations" && canUseBodViews) {
    return <BodOverviewSection activeId="overview" overview={props.overview} MetricGrid={MetricGrid} operationsBranchRevenueRows={props.operationsBranchRevenueRows} procurementRequests={props.procurementRequests} auditLogs={props.auditLogs} importReceipts={props.importReceipts} operationsFaultyRows={props.operationsFaultyRows} setActiveId={props.setActiveId} formatCountBadge={props.formatCountBadge} money={props.money} Table={Table} reportRevenueByDayRows={props.reportRevenueByDayRows} reportRevenueByMonthRows={props.reportRevenueByMonthRows} reportRevenueByYearRows={props.reportRevenueByYearRows} />;
  }

  if (["bodProcurement", "bodFaulty"].includes(activeId) && canUseBodViews) {
    const section = { bodProcurement: "procurement", bodFaulty: "faulty" }[activeId];
    return <BodOperationsSection section={section} setActiveId={props.setActiveId} formatCountBadge={props.formatCountBadge} importForm={props.importForm} setImportForm={props.setImportForm} warehouses={props.warehouses} procurementProductOptions={props.procurementProductOptions} procurementProductOptionMap={props.procurementProductOptionMap} submitProcurementRequest={props.submitProcurementRequest} loading={props.loading} procurementRequests={props.procurementRequests} Table={Table} dateTime={props.dateTime} importReceipts={props.importReceipts} operationsFaultyRows={props.operationsFaultyRows} updateFaultyStatus={props.updateFaultyStatus} />;
  }

  return null;
}
