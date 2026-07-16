import { PaginationControls, Table } from "@/shared/ui/admin/AdminDataTable";
import MetricGrid from "@/features/workbench/components/WorkbenchMetricGrid";
import BodProcurementWorkspace from "@/features/workbench/sections/bod/BodProcurementWorkspace";
import OperationsOverviewSection from "@/features/workbench/sections/operations/OperationsOverviewSection";
import OperationsStockAlertsSection from "@/features/workbench/sections/operations/OperationsStockAlertsSection";
import OperationsSupplySection from "@/features/workbench/sections/operations/OperationsSupplySection";
import WorkflowDomainSection from "@/features/workbench/sections/workflows/WorkflowDomainSection";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";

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
    return <section className={styles.stack}><OperationsSupplySection operationsProcurementRows={props.operationsProcurementRows} transfers={props.transfers} loading={props.loading} Table={Table} PaginationControls={PaginationControls} dateTime={props.dateTime} updateTransferStatus={props.updateTransferStatus} updateProcurementStatusAction={props.updateProcurementStatusAction} createProcurementInternalTransferAction={props.createProcurementInternalTransferAction} /><WorkflowDomainSection domain="shortages" title="Phiếu thiếu hàng" description="Tiếp nhận nhu cầu thiếu hàng từ chi nhánh và điều phối nguồn cung." can={props.can} roleName="OPERATIONS_MANAGER" /><WorkflowDomainSection domain="purchaseOrders" title="Đơn mua nhà cung cấp" description="Theo dõi đơn mua nhà cung cấp phát sinh từ phương án cung ứng." can={props.can} roleName="OPERATIONS_MANAGER" /></section>;
  }

  if (activeId === "faultyOps" && canUseOperationsViews && !canUseBodViews) {
    return <section className={styles.stack}><WorkflowDomainSection domain="externalRepairs" title="Duyệt sửa chữa ngoài bảo hành" description="Tiếp nhận hồ sơ đã được Supervisor chi nhánh duyệt và trình BOD." can={props.can} roleName="OPERATIONS_MANAGER" setMessage={props.setMessage} /><WorkflowDomainSection domain="supplierReturns" title="Trả hàng lỗi cho nhà cung cấp" description="Tiếp nhận hồ sơ Warehouse đã được Supervisor duyệt, trình BOD và theo dõi RMA, giao nhận, đối soát với nhà cung cấp." can={props.can} roleName="OPERATIONS_MANAGER" setMessage={props.setMessage} /></section>;
  }

  if (activeId === "bodProcurement" && canUseBodViews) {
    return <BodProcurementWorkspace {...props} Table={Table} />;
  }

  if (activeId === "bodFaulty" && canUseBodViews) {
    return <section className={styles.stack}><WorkflowDomainSection domain="externalRepairs" title="Phê duyệt sửa chữa ngoài bảo hành" description="Quyết định yêu cầu đã được Supervisor và Operations thẩm định trước khi chuyển Warehouse." can={props.can} roleName="BOD" setMessage={props.setMessage} /><WorkflowDomainSection domain="supplierReturns" title="Phê duyệt trả hàng lỗi cho NCC" description="Xem hồ sơ đã đi qua Warehouse, Supervisor và Operations trước khi quyết định duyệt hoặc từ chối." can={props.can} roleName="BOD" setMessage={props.setMessage} /></section>;
  }

  return null;
}
