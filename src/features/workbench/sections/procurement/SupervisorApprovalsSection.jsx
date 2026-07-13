import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import SupervisorBranchTransfersSection from "./SupervisorBranchTransfersSection";
import SupervisorOpsRequestSection from "./SupervisorOpsRequestSection";
import SupervisorWarehouseApprovalsSection from "./SupervisorWarehouseApprovalsSection";
import pageStyles from "./SupervisorApprovalsSection.module.css";

const VIEWS = ["warehouse-approvals", "branch-transfers", "ops-request"];

function isPendingTransfer(row) {
  return ["PENDING", "PENDING_SUPERVISOR_APPROVAL", "WAITING_SUPERVISOR_APPROVAL", "REQUESTED"]
    .includes(String(row.status || "").toUpperCase());
}

export default function SupervisorApprovalsSection(props) {
  const [view, setView] = useTaskView(VIEWS, "warehouse-approvals");
  const pendingProcurementCount = props.procurementRequests.filter(
    (row) => String(row.status || "").toUpperCase() === "PENDING_SUPERVISOR_APPROVAL",
  ).length;
  const warehouseApprovalCount = pendingProcurementCount + props.pendingStocktakingApprovals.length;
  const pendingTransferCount = props.supervisorTransferRows.filter(isPendingTransfer).length;
  const tabs = [
    { id: "warehouse-approvals", label: `Duyệt kho (${warehouseApprovalCount})` },
    { id: "branch-transfers", label: `Điều chuyển chi nhánh (${pendingTransferCount})` },
    { id: "ops-request", label: "Yêu cầu nhập hàng" },
  ];

  return (
    <section className={styles.stack}>
      <header className={pageStyles.header}>
        <div>
          <h2>Phê duyệt chi nhánh</h2>
          <p>Mỗi nhóm công việc có hàng chờ riêng để xử lý nhanh và tránh nhầm luồng.</p>
        </div>
        <div className={pageStyles.queueSummary} aria-label="Tổng số việc đang chờ">
          <span><strong>{warehouseApprovalCount}</strong> việc kho</span>
          <span><strong>{pendingTransferCount}</strong> điều chuyển</span>
        </div>
      </header>

      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Nhóm công việc phê duyệt chi nhánh"
        items={tabs}
        onSelect={setView}
      />

      {view === "warehouse-approvals" ? <SupervisorWarehouseApprovalsSection {...props} /> : null}
      {view === "branch-transfers" ? <SupervisorBranchTransfersSection {...props} /> : null}
      {view === "ops-request" ? <SupervisorOpsRequestSection {...props} /> : null}
    </section>
  );
}
