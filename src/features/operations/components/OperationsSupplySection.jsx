import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import TransferDiscrepancyPanel from "@/features/transfers/components/TransferDiscrepancyPanel";
import WorkflowDomainSection from "@/features/operational-workflows/components/WorkflowDomainSection";
import OperationsProcurementSection from "./OperationsProcurementSection";
import OperationsTransferQueue from "@/features/transfers/ui/OperationsTransferQueue";

const VIEWS = ["source-selection", "transfer-progress", "discrepancies", "shortages", "purchase-orders"];
const ACTIONABLE_REQUEST_STATUSES = new Set(["SUPERVISOR_APPROVED", "OPS_REVIEWING"]);
const TERMINAL_TRANSFER_STATUSES = new Set(["COMPLETED", "REJECTED", "CANCELLED"]);

export default function OperationsSupplySection({
  operationsProcurementRows,
  transfers,
  Table,
  PaginationControls,
  dateTime,
  loading,
  updateTransferStatus,
  updateProcurementStatusAction,
  createProcurementInternalTransferAction,
  can,
  setMessage,
}) {
  const [view, setView] = useTaskView(VIEWS, "source-selection", "supplyView");
  const requestCount = operationsProcurementRows.filter((row) => (
    ACTIONABLE_REQUEST_STATUSES.has(String(row.status || "").toUpperCase())
  )).length;
  const transferCount = transfers.filter((row) => (
    !TERMINAL_TRANSFER_STATUSES.has(String(row.status || "").toUpperCase())
  )).length;
  const discrepancyCount = transfers.reduce((total, transfer) => (
    total + (transfer.discrepancies || []).filter((item) => item.status === "OPEN").length
  ), 0);

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Nhóm công việc cung ứng"
        items={[
          { id: "source-selection", label: `Chọn nguồn (${requestCount})` },
          { id: "transfer-progress", label: `Chuyển kho (${transferCount})` },
          { id: "discrepancies", label: `Chênh lệch (${discrepancyCount})` },
          { id: "shortages", label: "Phiếu thiếu hàng" },
          { id: "purchase-orders", label: "Mua nhà cung cấp" },
        ]}
        onSelect={setView}
      />

      {view === "source-selection" ? (
        <OperationsProcurementSection
          operationsProcurementRows={operationsProcurementRows}
          Table={Table}
          loading={loading}
          updateProcurementStatusAction={updateProcurementStatusAction}
          createProcurementInternalTransferAction={createProcurementInternalTransferAction}
        />
      ) : null}

      {view === "transfer-progress" ? (
        <OperationsTransferQueue
          transfers={transfers}
          Table={Table}
          PaginationControls={PaginationControls}
          dateTime={dateTime}
          loading={loading}
          updateTransferStatus={updateTransferStatus}
        />
      ) : null}

      {view === "discrepancies" ? (
        <TransferDiscrepancyPanel transfers={transfers} isOperations loading={loading} showEmpty />
      ) : null}

      {view === "shortages" ? (
        <WorkflowDomainSection
          domain="shortages"
          title="Phiếu thiếu hàng"
          description="Tiếp nhận nhu cầu thiếu hàng từ chi nhánh và điều phối nguồn cung."
          can={can}
          roleName="OPERATIONS_MANAGER"
          setMessage={setMessage}
        />
      ) : null}

      {view === "purchase-orders" ? (
        <WorkflowDomainSection
          domain="purchaseOrders"
          title="Đơn mua nhà cung cấp"
          description="Theo dõi đơn mua nhà cung cấp phát sinh từ phương án cung ứng."
          can={can}
          roleName="OPERATIONS_MANAGER"
          setMessage={setMessage}
        />
      ) : null}
    </section>
  );
}
