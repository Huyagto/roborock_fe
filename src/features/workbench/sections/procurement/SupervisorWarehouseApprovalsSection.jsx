import { getWorkflowStatusLabel } from "@/features/workbench/domain/statusLabels";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function SupervisorWarehouseApprovalsSection({
  procurementRequests,
  pendingStocktakingApprovals,
  loading,
  approveStocktakingReport,
  updateProcurementStatusAction,
  Table,
}) {
  const pendingProcurementRows = procurementRequests.filter(
    (row) => String(row.status || "").toUpperCase() === "PENDING_SUPERVISOR_APPROVAL",
  );

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yêu cầu nhập hàng từ warehouse</h2>
            <p>Duyệt nhu cầu bổ sung hàng của kho chi nhánh trước khi gửi Operations xử lý.</p>
          </div>
        </div>
        <Table
          rows={pendingProcurementRows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button
                    type="button"
                    onClick={() => updateProcurementStatusAction(row.id, "SUPERVISOR_APPROVED", `Đã duyệt và gửi yêu cầu nhập #${row.id} tới Operations.`)}
                    disabled={loading}
                  >
                    Duyệt &amp; gửi Operations
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)}
                    disabled={loading}
                  >
                    Từ chối
                  </button>
                </div>
              ),
            },
          ]}
          emptyText="Không có yêu cầu nhập hàng nào từ warehouse đang chờ duyệt."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Báo cáo chênh lệch kho</h2>
            <p>Xác nhận báo cáo kiểm kê do warehouse gửi lên.</p>
          </div>
        </div>
        <Table
          rows={pendingStocktakingApprovals}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "status", label: "Trạng thái", render: (row) => getWorkflowStatusLabel(row.status) },
            { key: "items", label: "Sai lệch", render: (row) => row.items?.filter((item) => Number(item.actualQuantity) !== Number(item.systemQuantity)).length || 0 },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <button type="button" onClick={() => approveStocktakingReport(row.id)} disabled={loading}>
                  Duyệt báo cáo
                </button>
              ),
            },
          ]}
          emptyText="Không có báo cáo kiểm kê nào đang chờ duyệt."
        />
      </section>
    </section>
  );
}
