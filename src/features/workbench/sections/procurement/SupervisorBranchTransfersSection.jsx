import { useState } from "react";
import { getTransferStatusLabel } from "@/features/workbench/domain/statusLabels";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

const PENDING_STATUSES = new Set(["WAITING_SOURCE_SUPERVISOR", "PENDING"]);

export default function SupervisorBranchTransfersSection({
  supervisorTransferRows,
  loading,
  updateTransferStatus,
  normalizeVietnameseText,
  Table,
}) {
  const [selectedId, setSelectedId] = useState("");
  const [rejectingId, setRejectingId] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const rows = supervisorTransferRows.filter((row) => PENDING_STATUSES.has(String(row.status || "").toUpperCase()));
  const selected = rows.find((row) => String(row.id) === selectedId);

  async function reject(row) {
    if (rejectionReason.trim().length < 3) return;
    await updateTransferStatus(row.id, "REJECTED", undefined, rejectionReason.trim());
    setRejectingId("");
    setRejectionReason("");
  }

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Điều chuyển giữa các chi nhánh</h2>
            <p>Supervisor nguồn kiểm tra đầy đủ tuyến kho, hàng hóa và tồn khả dụng trước khi duyệt.</p>
          </div>
        </div>
        <Table
          rows={rows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "procurement", label: "Procurement", render: (row) => row.procurementRequest?.id ? `#${row.procurementRequest.id}` : "-" },
            { key: "route", label: "Tuyến", render: (row) => `${row.fromWarehouse?.branch?.name || "-"} → ${row.toWarehouse?.branch?.name || "-"}` },
            { key: "items", label: "Mặt hàng", render: (row) => `${row.items?.length || 0} dòng` },
            {
              key: "actions", label: "Thao tác", render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => setSelectedId(String(row.id))}>Xem chi tiết</button>
                  <button type="button" onClick={() => updateTransferStatus(row.id, "WAITING_SOURCE_WAREHOUSE")} disabled={loading}>Đồng ý</button>
                  <button type="button" onClick={() => { setRejectingId(String(row.id)); setRejectionReason(""); }} disabled={loading}>Từ chối</button>
                </div>
              ),
            },
          ]}
          emptyText="Không có yêu cầu điều chuyển chờ Supervisor nguồn duyệt."
        />
      </section>

      {selected ? (
        <section className={styles.panel} aria-label={`Chi tiết transfer #${selected.id}`}>
          <div className={styles.panelHeader}><div><h2>Chi tiết transfer #{selected.id}</h2><p>{getTransferStatusLabel(selected.status)}</p></div><button type="button" onClick={() => setSelectedId("")}>Đóng</button></div>
          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}><span>Kho nguồn</span><strong>{selected.fromWarehouse?.name || "-"}</strong><p>{selected.fromWarehouse?.branch?.name || "-"}</p></div>
            <div className={styles.orderDetailBlock}><span>Kho nhận</span><strong>{selected.toWarehouse?.name || "-"}</strong><p>{selected.toWarehouse?.branch?.name || "-"}</p></div>
            <div className={styles.orderDetailBlock}><span>OPS tạo</span><strong>{selected.requester?.fullName || "-"}</strong><p>{normalizeVietnameseText(selected.note) || "Không có ghi chú"}</p></div>
          </div>
          <Table rows={selected.items || []} columns={[
            { key: "product", label: "Sản phẩm", render: (item) => item.product?.name || "-" },
            { key: "sku", label: "SKU", render: (item) => item.product?.sku || "-" },
            { key: "quantity", label: "Số lượng" },
          ]} emptyText="Transfer chưa có mặt hàng." />
        </section>
      ) : null}

      {rejectingId ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}><div><h2>Từ chối transfer #{rejectingId}</h2><p>Lý do được lưu riêng trong lịch sử xử lý.</p></div></div>
          <label>Lý do từ chối<textarea value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} /></label>
          <div className={styles.formActions}>
            <button type="button" onClick={() => reject(rows.find((row) => String(row.id) === rejectingId))} disabled={loading || rejectionReason.trim().length < 3}>Xác nhận từ chối</button>
            <button type="button" onClick={() => setRejectingId("")} disabled={loading}>Hủy</button>
          </div>
        </section>
      ) : null}
    </section>
  );
}
