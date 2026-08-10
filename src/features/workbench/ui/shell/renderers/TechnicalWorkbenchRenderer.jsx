"use client";

import { Table } from "@/shared/ui/admin/AdminDataTable";
import TechWorkbenchSection from "@/features/after-sales/components/technical/TechWorkbenchSection";
import TechnicalWalkInRepairSection from "@/features/after-sales/components/technical/TechnicalWalkInRepairSection";
import TechnicalDeviceHistorySection from "@/features/after-sales/components/technical/TechnicalDeviceHistorySection";
import WorkflowDomainSection from "@/features/operational-workflows/components/WorkflowDomainSection";
import useTaskView from "@/shared/hooks/useTaskView";
import SectionTabs from "@/shared/ui/navigation/SectionTabs";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

export const TECHNICAL_SECTION_IDS = new Set(["diagnostics", "quality", "deviceHistory"]);

const TECHNICAL_WARRANTY_STATUS_ORDER = [
  "SUBMITTED",
  "SERVICE_REVIEWING",
  "WAITING_CUSTOMER",
  "WAITING_FOR_PRODUCT",
  "APPROVED_FOR_RECEIPT",
  "SERIAL_MISMATCH",
  "PRODUCT_RECEIVED",
  "TECH_RECHECK_REQUIRED",
  "TECH_INSPECTING",
  "INSPECTING",
  "WAITING_REPLACEMENT_APPROVAL",
  "REPLACEMENT_APPROVED",
  "WAITING_CUSTOMER_SUPPLIER_CONFIRMATION",
  "WAITING_SUPPLIER_DISPATCH",
  "TECHNICAL_REPAIR_REVIEW_REQUIRED",
  "WAITING_SUPERVISOR_REPAIR_APPROVAL",
  "WAITING_OPERATIONS_REPAIR_APPROVAL",
  "WAITING_BOD_REPAIR_APPROVAL",
  "WAITING_TECH_HANDOVER_TO_WAREHOUSE",
  "WAITING_WAREHOUSE_EXTERNAL_RECEIPT",
  "WAITING_WAREHOUSE_EXTERNAL_SEND",
  "WAITING_EXTERNAL_REPAIR",
  "READY_TO_DELIVER_REPLACEMENT",
  "READY_TO_RETURN",
  "WAITING_CUSTOMER_PICKUP",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

export default function TechnicalWorkbenchRenderer(props) {
  const [qualityView, setQualityView] = useTaskView(["warranty", "history"], "warranty", "subview");

  if (props.activeId === "deviceHistory") {
    return <TechnicalDeviceHistorySection setMessage={props.setMessage} setError={props.setError} />;
  }

  if (props.activeId === "quality") {
    return (
      <section className={styles.stack}>
        <SectionTabs
          activeId={qualityView}
          ariaLabel="Quản lý đơn bảo hành kỹ thuật"
          items={[
            { id: "warranty", label: "Đơn bảo hành" },
            { id: "history", label: "Lịch sử" },
          ]}
          onSelect={setQualityView}
        />
        {qualityView === "warranty" ? (
          <>
            <TechnicalWalkInRepairSection setMessage={props.setMessage} />
            <WorkflowDomainSection domain="afterSales" title="Đơn bảo hành" can={props.can} roleName="TECHNICAL_STAFF" setMessage={props.setMessage} enableStatusFilter statusOrder={TECHNICAL_WARRANTY_STATUS_ORDER} typeFilter="WARRANTY" />
          </>
        ) : (
          <TechWorkbenchSection {...props} activeId="quality" Table={Table} />
        )}
      </section>
    );
  }
  return <TechWorkbenchSection {...props} Table={Table} />;
}
