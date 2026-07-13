import styles from "@/shared/ui/admin/AdminSurface.module.css";
import { getTechStatusLabel } from "./techStatusLabels";

export default function TechReadOnlyViews({ activeId, dateTime, getTechClassificationLabel, getTechRecommendationLabel, money, parts, Table, techHistoryRows }) {
  if (activeId === "parts") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Tra cứu linh kiện</h2>
              <p>Tham khảo tồn linh kiện khi lập phương án sửa chữa. Việc xuất kho do bộ phận kho xác nhận.</p>
            </div>
          </div>
          <Table
            rows={parts}
            columns={[
              { key: "sku", label: "SKU" },
              { key: "name", label: "Linh kiện" },
              { key: "quantity", label: "Tồn" },
              { key: "price", label: "Giá", render: (row) => money(row.price) },
              { key: "status", label: "Trạng thái" },
            ]}
            emptyText="Chưa có dữ liệu linh kiện."
          />
        </section>
      </section>
    );
  }

  if (activeId === "quality") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Lịch sử công việc kỹ thuật</h2>
              <p>Tra cứu các phiếu kiểm tra và kết quả xử lý gần đây.</p>
            </div>
          </div>
          <Table
            rows={techHistoryRows}
            columns={[
              { key: "id", label: "Case", render: (row) => `#${row.id}` },
              { key: "productName", label: "Sản phẩm" },
              { key: "sku", label: "SKU" },
              { key: "branchName", label: "Chi nhánh" },
              { key: "faultyStatus", label: "Trạng thái", render: (row) => getTechStatusLabel(row.faultyStatus) },
              { key: "classification", label: "Phân loại", render: (row) => getTechClassificationLabel(row.classification) },
              { key: "recommendation", label: "Đề xuất", render: (row) => getTechRecommendationLabel(row.recommendation) },
              { key: "inspectionFormCode", label: "Phiếu KT" },
              { key: "inspectedAt", label: "Cập nhật", render: (row) => dateTime(row.inspectedAt) },
            ]}
            emptyText="Chưa có lịch sử xử lý bảo hành."
          />
        </section>

      </section>
    );
  }

  return null;
}
