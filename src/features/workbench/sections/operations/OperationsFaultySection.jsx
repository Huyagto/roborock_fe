import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";
import { getFaultyStatusLabel } from "@/features/workbench/domain/statusLabels";

export default function OperationsFaultySection({
  opsFaultyEscalation,
  setOpsFaultyEscalation,
  operationsFaultyRows,
  submitOpsFaultyEscalation,
  loading,
  Table,
  dateTime,
}) {
  const selectedCase = operationsFaultyRows.find((item) => String(item.id) === String(opsFaultyEscalation.faultyProductId)) || null;
  const latestDiagnostic = selectedCase?.diagnostics?.[0] || null;
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Báo cáo hàng lỗi từ supervisor / technical</h2>
            <p>Danh sách case lỗi tập trung để Ops đánh giá và gửi quyết định xử lý lên BOD khi cần.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Case hàng lỗi
            <select value={opsFaultyEscalation.faultyProductId} onChange={(event) => setOpsFaultyEscalation((current) => ({ ...current, faultyProductId: event.target.value }))}>
              <option value="">Chọn case lỗi</option>
              {operationsFaultyRows.map((item) => (
                <option key={item.id} value={item.id}>#{item.id} - {item.product?.name || "-"} - {item.warehouse?.branch?.name || "-"}</option>
              ))}
            </select>
          </label>
          <label className={styles.fullSpan}>
            Ghi chú gửi BOD
            <textarea value={opsFaultyEscalation.note} onChange={(event) => setOpsFaultyEscalation((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: hàng lỗi nhà sản xuất, cần quyết định đổi NCC hoặc tiêu hủy..." />
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={submitOpsFaultyEscalation} disabled={loading || !selectedCase}>Gửi yêu cầu xử lý hàng lỗi lên BOD</button>
          </div>
        </div>
        {selectedCase ? <div className={styles.orderDetailGrid}>
          <div className={styles.orderDetailBlock}><span>Hiện trạng</span><strong>{getFaultyStatusLabel(selectedCase.status)}</strong><p>{selectedCase.reason || "Không có mô tả lỗi"}</p></div>
          <div className={styles.orderDetailBlock}><span>Kết quả kỹ thuật gần nhất</span><strong>{latestDiagnostic?.issue || "Chưa có chẩn đoán"}</strong><p>{latestDiagnostic?.actionTaken || "Chưa có đề xuất xử lý"}</p></div>
          <div className={styles.orderDetailBlock}><span>Người kiểm tra</span><strong>{latestDiagnostic?.technician?.fullName || "Chưa phân công"}</strong><p>{latestDiagnostic?.createdAt ? dateTime(latestDiagnostic.createdAt) : "-"}</p></div>
        </div> : null}
        <Table
          rows={operationsFaultyRows}
          columns={[
            { key: "id", label: "Case", render: (row) => `#${row.id}` },
            { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || "-" },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "quantity", label: "SL" },
            { key: "status", label: "Trạng thái", render: (row) => getFaultyStatusLabel(row.status) },
            { key: "reporter", label: "Báo cáo bởi", render: (row) => row.reporter?.fullName || "-" },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
          ]}
          emptyText="Chưa có báo cáo hàng lỗi nào."
        />
      </section>
    </section>
  );
}

