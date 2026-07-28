import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import SupervisorBranchTransfersSection from "@/features/transfers/components/SupervisorBranchTransfersSection";
import SupervisorWarehouseApprovalsSection from "./SupervisorWarehouseApprovalsSection";
import pageStyles from "../styles/SupervisorApprovalsSection.module.css";

const VIEWS = ["warehouse-approvals", "branch-transfers"];

function isPendingTransfer(row) {
  return ["PENDING", "PENDING_SUPERVISOR_APPROVAL", "WAITING_SUPERVISOR_APPROVAL", "REQUESTED"]
    .includes(String(row.status || "").toUpperCase());
}

export default function SupervisorApprovalsSection(props) {
  const [view, setView] = useTaskView(VIEWS, "warehouse-approvals");
  const pendingProcurementCount = props.procurementRequests.filter((row) => {
    const branchId = String(row.warehouse?.branch?.id || row.warehouse?.branchId || "");
    return String(row.status || "").toUpperCase() === "PENDING_SUPERVISOR_APPROVAL"
      && Boolean(props.currentWorkbenchBranchId)
      && branchId === String(props.currentWorkbenchBranchId);
  }).length;
  const warehouseApprovalCount = pendingProcurementCount + props.pendingStocktakingApprovals.length;
  const pendingTransferCount = props.supervisorTransferRows.filter(isPendingTransfer).length;
  const tabs = [
    { id: "warehouse-approvals", label: `Duyệt kho (${warehouseApprovalCount})` },
    { id: "branch-transfers", label: `Điều chuyển chi nhánh (${pendingTransferCount})` },
  ];

  return (
    <section className={styles.stack}>
      <header className={pageStyles.header}>
        <div>
          <h2>Việc cần duyệt tại chi nhánh</h2>
          <p>Chỉ hiển thị hồ sơ đang chờ quyết định trong phạm vi chi nhánh được phân công.</p>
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
    </section>
  );
}
