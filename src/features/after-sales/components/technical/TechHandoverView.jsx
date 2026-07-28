import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import { getTechStatusLabel } from "../../logic/technical/model/techStatusLabels";

export default function TechHandoverView({
  loading,
  techFaultyRows,
  techForm,
  setTechForm,
  onFaultyCaseChange,
  escalateTechCase,
  getTechClassificationLabel,
  getTechRecommendationLabel,
  Table,
}) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Chuyển quản lý chi nhánh xử lý</h2>
            <p>Chuyển case có ngoại lệ cho quản lý chi nhánh. Quản lý và OPS chịu trách nhiệm trình cấp cao hơn khi cần.</p>
          </div>
        </div>
        {techFaultyRows.length ? (
          <div className={styles.formGrid}>
            <label>
              Case lỗi
              <select value={techForm.faultyProductId} onChange={onFaultyCaseChange}>
                <option value="">Chọn case lỗi</option>
                {techFaultyRows.map((item) => <option key={item.id} value={item.id}>#{item.id} - {item.product?.name || "-"}</option>)}
              </select>
            </label>
            <label className={styles.fullSpan}>
              Lý do cần quản lý xử lý
              <textarea value={techForm.escalationNote} onChange={(event) => setTechForm((current) => ({ ...current, escalationNote: event.target.value }))} />
            </label>
            <div className={styles.formActions}><button type="button" onClick={escalateTechCase} disabled={loading}>Chuyển quản lý chi nhánh</button></div>
          </div>
        ) : <div className={styles.emptyBox}>Hiện chưa có case hàng lỗi để bàn giao hoặc escalation.</div>}
      </section>
      <section className={styles.panel}>
        <div className={styles.panelHeader}><div><h2>Tóm tắt đề xuất xử lý</h2><p>Đối chiếu kết quả kỹ thuật trước khi chuyển case cho quản lý.</p></div></div>
        <Table
          rows={techFaultyRows}
          columns={[
            { key: "id", label: "Case", render: (row) => `#${row.id}` },
            { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || "-" },
            { key: "warehouse", label: "Kho lỗi", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "status", label: "Trạng thái", render: (row) => getTechStatusLabel(row.status) },
            { key: "classification", label: "Phân loại", render: (row) => getTechClassificationLabel(row.latestDiagnostic?.classification) },
            { key: "recommendation", label: "Đề xuất", render: (row) => getTechRecommendationLabel(row.latestDiagnostic?.recommendation) },
          ]}
          emptyText="Chưa có case handover nào."
        />
      </section>
    </section>
  );
}
