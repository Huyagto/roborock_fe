import { useState } from "react";
import OperationsApprovalsSection from "@/features/operations/components/OperationsApprovalsSection";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import WorkflowDomainSection from "@/features/operational-workflows/components/WorkflowDomainSection";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import BodProcurementApprovalSection from "../ui/BodProcurementApprovalSection";
import { BranchReportCards } from "../ui/ProcurementInboundSection";
import SupervisorApprovalsSection from "../ui/SupervisorApprovalsSection";

const BOD_APPROVAL_VIEWS = ["procurement", "supplierReturns", "managerReports"];

function BodApprovalWorkspace(props) {
  const [view, setView] = useTaskView(BOD_APPROVAL_VIEWS, "procurement", "approval-view");
  const [selectedBodProcurementId, setSelectedBodProcurementId] = useState("");
  const pendingProcurementCount = props.procurementRequests.filter(
    (item) => String(item.status || "") === "WAITING_BOD_APPROVAL",
  ).length;

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Nhóm phê duyệt BOD"
        items={[
          { id: "procurement", label: `Duyệt nhập hàng (${pendingProcurementCount})` },
          { id: "supplierReturns", label: "Duyệt trả hàng NCC" },
          { id: "managerReports", label: "Báo cáo Manager" },
        ]}
        onSelect={setView}
      />

      {view === "procurement" ? (
        <BodProcurementApprovalSection
          {...props}
          selectedBodProcurementId={selectedBodProcurementId}
          setSelectedBodProcurementId={setSelectedBodProcurementId}
        />
      ) : null}

      {view === "supplierReturns" ? (
        <WorkflowDomainSection
          domain="supplierReturns"
          title="Duyệt trả hàng lỗi cho nhà cung cấp"
          description="Quyết định các hồ sơ trả NCC đã được Supervisor và Operations thẩm định."
          can={props.can}
          roleName="BOD"
          setMessage={props.setMessage}
          setError={props.setError}
        />
      ) : null}

      {view === "managerReports" ? (
        <BranchReportCards auditLogs={props.auditLogs} dateTime={props.dateTime} />
      ) : null}
    </section>
  );
}

function SupervisorApprovalWorkspace(props) {
  const [view, setView] = useTaskView(["branchApprovals", "supplierReceipts", "supplierReturns"], "branchApprovals", "approval-view");

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Nhóm phê duyệt Supervisor"
        items={[
          { id: "branchApprovals", label: "Duyệt nghiệp vụ chi nhánh" },
          { id: "supplierReceipts", label: "Phân công nhận hàng NCC" },
          { id: "supplierReturns", label: "Duyệt trả hàng NCC" },
        ]}
        onSelect={setView}
      />
      {view === "branchApprovals" ? <SupervisorApprovalsSection {...props} /> : null}
      {view === "supplierReceipts" ? (
        <WorkflowDomainSection
          domain="purchaseOrders"
          title="Phân công nhân viên nhận hàng nhà cung cấp"
          description="Chọn Warehouse Staff của chi nhánh để nhận và kiểm tra từng phiếu hàng."
          can={props.can}
          roleName="STORE_SUPERVISOR"
          setMessage={props.setMessage}
          setError={props.setError}
        />
      ) : null}
      {view === "supplierReturns" ? (
        <WorkflowDomainSection
          domain="supplierReturns"
          title="Duyệt yêu cầu trả hàng lỗi"
          description="Kiểm tra hồ sơ Warehouse trước khi chuyển Operations."
          can={props.can}
          roleName="STORE_SUPERVISOR"
          setMessage={props.setMessage}
          setError={props.setError}
        />
      ) : null}
    </section>
  );
}

export default function ProcurementWorkflowSection(props) {
  if (props.canUseOperationsViews && !props.canUseBodViews) {
    return <OperationsApprovalsSection {...props} />;
  }

  if (props.canUseBodViews) {
    return <BodApprovalWorkspace {...props} />;
  }

  if (props.activeId === "approvals") {
    return <SupervisorApprovalWorkspace {...props} />;
  }

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Phiếu nhập kho</h2>
            <p>Chức năng hệ thống.</p>
          </div>
        </div>
        <props.Table
          columns={[
            { key: "id", label: "Mã" },
            { key: "desc", label: "Mô tả" },
            { key: "status", label: "Trạng thái" },
          ]}
          rows={[]}
          emptyText="Chưa có dữ liệu: Phiếu nhập kho."
        />
      </section>
    </section>
  );
}
