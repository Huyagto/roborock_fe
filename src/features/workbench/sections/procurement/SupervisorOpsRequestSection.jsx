import { getProcurementStatusLabel } from "@/features/workbench/domain/procurementLabels";
import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import { ProcurementProductFields } from "./ProcurementInboundSection";

export default function SupervisorOpsRequestSection({
  importForm,
  setImportForm,
  warehouses,
  procurementProductOptions,
  procurementProductOptionMap,
  procurementRequests,
  loading,
  submitSupervisorOpsProcurementRequest,
  Table,
}) {
  const [view, setView] = useTaskView(["create", "history"], "create", "subview");
  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Chức năng yêu cầu nhập hàng"
        items={[
          { id: "create", label: "Tạo yêu cầu" },
          { id: "history", label: `Lịch sử (${procurementRequests.length})` },
        ]}
        onSelect={setView}
      />

      {view === "create" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tạo yêu cầu nhập hàng tới Operations</h2>
            <p>Yêu cầu do supervisor tạo sẽ được đánh dấu đã duyệt cấp chi nhánh và chuyển thẳng tới Operations.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <ProcurementProductFields
            importForm={importForm}
            setImportForm={setImportForm}
            warehouses={warehouses}
            procurementProductOptions={procurementProductOptions}
            procurementProductOptionMap={procurementProductOptionMap}
          />
          <div className={styles.formActions}>
            <button type="button" onClick={submitSupervisorOpsProcurementRequest} disabled={loading}>
              Tạo &amp; gửi Operations
            </button>
          </div>
        </div>
      </section> : null}

      {view === "history" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Lịch sử yêu cầu nhập hàng</h2>
            <p>Theo dõi trạng thái xử lý sau khi chuyển tới Operations.</p>
          </div>
        </div>
        <Table
          rows={procurementRequests}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "status", label: "Trạng thái", render: (row) => getProcurementStatusLabel(row.status) },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
          ]}
          emptyText="Chưa có yêu cầu nhập hàng."
        />
      </section> : null}
    </section>
  );
}
