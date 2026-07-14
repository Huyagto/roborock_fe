import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import TransferDiscrepancyPanel from "../inventory/transfers/TransferDiscrepancyPanel";
import OperationsProcurementSection from "./OperationsProcurementSection";
import OperationsTransferQueue from "./OperationsTransferQueue";

const VIEWS = ["branch-requests", "transfer-progress"];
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
}) {
  const [view, setView] = useTaskView(VIEWS, "branch-requests");
  const requestCount = operationsProcurementRows.filter((row) => (
    ACTIONABLE_REQUEST_STATUSES.has(String(row.status || "").toUpperCase())
  )).length;
  const transferCount = transfers.filter((row) => (
    !TERMINAL_TRANSFER_STATUSES.has(String(row.status || "").toUpperCase())
  )).length;

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Nhóm công việc cung ứng"
        items={[
          { id: "branch-requests", label: `Yêu cầu từ chi nhánh (${requestCount})` },
          { id: "transfer-progress", label: `Tiến độ chuyển kho (${transferCount})` },
        ]}
        onSelect={setView}
      />

      {view === "branch-requests" ? (
        <OperationsProcurementSection
          operationsProcurementRows={operationsProcurementRows}
          Table={Table}
          loading={loading}
          updateProcurementStatusAction={updateProcurementStatusAction}
          createProcurementInternalTransferAction={createProcurementInternalTransferAction}
        />
      ) : null}

      {view === "transfer-progress" ? (
        <>
          <OperationsTransferQueue
            transfers={transfers}
            Table={Table}
            PaginationControls={PaginationControls}
            dateTime={dateTime}
            loading={loading}
            updateTransferStatus={updateTransferStatus}
          />
          <TransferDiscrepancyPanel transfers={transfers} isOperations loading={loading} />
        </>
      ) : null}
    </section>
  );
}
