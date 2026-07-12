import { useState } from "react";
import OperationsApprovalsSection from "@/features/workbench/sections/operations/OperationsApprovalsSection";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import BodProcurementApprovalSection from "./BodProcurementApprovalSection";
import ProcurementInboundSection from "./ProcurementInboundSection";
import SupervisorApprovalsSection from "./SupervisorApprovalsSection";

export default function ProcurementWorkflowSection(props) {
  const [selectedBodProcurementId, setSelectedBodProcurementId] = useState("");

  if (props.activeId === "inbound") {
    return <ProcurementInboundSection {...props} />;
  }

  if (props.canUseOperationsViews && !props.canUseBodViews) {
    return <OperationsApprovalsSection {...props} />;
  }

  if (props.canUseBodViews) {
    return (
      <BodProcurementApprovalSection
        {...props}
        selectedBodProcurementId={selectedBodProcurementId}
        setSelectedBodProcurementId={setSelectedBodProcurementId}
      />
    );
  }

  if (props.activeId === "approvals") {
    return <SupervisorApprovalsSection {...props} />;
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
