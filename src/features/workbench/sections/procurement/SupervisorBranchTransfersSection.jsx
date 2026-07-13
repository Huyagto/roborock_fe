import { getTransferStatusLabel } from "@/features/workbench/domain/statusLabels";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

const PENDING_STATUSES = new Set([
  "PENDING",
  "PENDING_SUPERVISOR_APPROVAL",
  "WAITING_SUPERVISOR_APPROVAL",
  "REQUESTED",
]);

export default function SupervisorBranchTransfersSection({
  supervisorTransferRows,
  loading,
  updateTransferStatus,
  normalizeVietnameseText,
  Table,
}) {
  const rows = supervisorTransferRows.slice().sort((left, right) => {
    const leftPending = PENDING_STATUSES.has(String(left.status || "").toUpperCase());
    const rightPending = PENDING_STATUSES.has(String(right.status || "").toUpperCase());
    return Number(rightPending) - Number(leftPending);
  });

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h2>Điều chuyển giữa các chi nhánh</h2>
          <p>Luồng điều phối tồn kho nội bộ được tách khỏi yêu cầu nhập hàng của warehouse.</p>
        </div>
      </div>
      <Table
        rows={rows}
        columns={[
          { key: "id", label: "Mã", render: (row) => `#${row.id}` },
          { key: "route", label: "Tuyến", render: (row) => `${row.fromWarehouse?.branch?.name || "-"} → ${row.toWarehouse?.branch?.name || "-"}` },
          { key: "items", label: "Mặt hàng", render: (row) => `${row.items?.length || 0} dòng` },
          { key: "note", label: "Ghi chú", render: (row) => normalizeVietnameseText(row.note) || "-" },
          {
            key: "actions",
            label: "Thao tác",
            render: (row) => {
              const normalizedStatus = String(row.status || "").toUpperCase();
              const canApprove = PENDING_STATUSES.has(normalizedStatus);

              return canApprove ? (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => updateTransferStatus(row.id, "APPROVED")} disabled={loading}>
                    Duyệt điều chuyển
                  </button>
                  <button type="button" onClick={() => updateTransferStatus(row.id, "REJECTED")} disabled={loading}>
                    Từ chối
                  </button>
                </div>
              ) : getTransferStatusLabel(normalizedStatus);
            },
          },
        ]}
        emptyText="Không có yêu cầu điều chuyển giữa chi nhánh."
      />
    </section>
  );
}
