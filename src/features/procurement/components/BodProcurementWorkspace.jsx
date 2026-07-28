"use client";

import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import WorkflowDomainSection from "@/features/operational-workflows/components/WorkflowDomainSection";
import BodOperationsSection from "@/features/operations/components/BodOperationsSection";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

export default function BodProcurementWorkspace(props) {
  const [view, setView] = useTaskView(["purchaseOrders", "requestHistory"], "purchaseOrders", "procurement-view");

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Chức năng nhập hàng nhà cung cấp"
        items={[
          { id: "purchaseOrders", label: "Đơn mua nhà cung cấp" },
          { id: "requestHistory", label: `Lịch sử yêu cầu nhập (${props.procurementRequests.length})` },
        ]}
        onSelect={setView}
      />

      {view === "purchaseOrders" ? (
        <WorkflowDomainSection
          domain="purchaseOrders"
          title="Đơn mua nhà cung cấp"
          description="Gửi đơn cho nhà cung cấp, theo dõi xác nhận và tiến độ kho nhận hàng."
          can={props.can}
          roleName="BOD"
        />
      ) : null}

      {view === "requestHistory" ? (
        <BodOperationsSection
          section="procurement"
          setActiveId={props.setActiveId}
          formatCountBadge={props.formatCountBadge}
          importForm={props.importForm}
          setImportForm={props.setImportForm}
          warehouses={props.warehouses}
          procurementProductOptions={props.procurementProductOptions}
          procurementProductOptionMap={props.procurementProductOptionMap}
          submitProcurementRequest={props.submitProcurementRequest}
          loading={props.loading}
          procurementRequests={props.procurementRequests}
          Table={props.Table}
          dateTime={props.dateTime}
          importReceipts={props.importReceipts}
          operationsFaultyRows={props.operationsFaultyRows}
          updateFaultyStatus={props.updateFaultyStatus}
        />
      ) : null}
    </section>
  );
}
