import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function TechReadOnlyViews({ activeId, appointments, dateTime, getTechClassificationLabel, getTechRecommendationLabel, money, parts, Table, techFaultyReportRows, techHistoryRows }) {
  if (activeId === "appointments") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Lịch hẹn kỹ thuật</h2>
              <p>Theo dõi lịch hẹn khách hàng liên quan đến bảo hành và kiểm tra thiết bị.</p>
            </div>
          </div>
          <Table
            rows={appointments}
            columns={[
              { key: "id", label: "Mã", render: (row) => `#${row.id}` },
              { key: "customer", label: "Khách", render: (row) => row.customer?.fullName || row.customer?.email || "-" },
              { key: "serviceType", label: "Dịch vụ" },
              { key: "scheduleAt", label: "Lịch hẹn", render: (row) => dateTime(row.scheduleAt) },
              { key: "status", label: "Trạng thái" },
              { key: "notes", label: "Ghi chú" },
            ]}
            emptyText="Chưa có lịch hẹn kỹ thuật nào."
          />
        </section>
      </section>
    );
  }

  if (activeId === "parts") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Kho linh kiện kỹ thuật</h2>
              <p>Theo dõi linh kiện phục vụ sửa chữa để đối chiếu với đề xuất xử lý.</p>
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
              <h2>Lịch sử xử lý bảo hành</h2>
              <p>Xem lại các phiếu kiểm tra và kết quả xử lý gần đây của kỹ thuật.</p>
            </div>
          </div>
          <Table
            rows={techHistoryRows}
            columns={[
              { key: "id", label: "Case", render: (row) => `#${row.id}` },
              { key: "productName", label: "Sản phẩm" },
              { key: "sku", label: "SKU" },
              { key: "branchName", label: "Chi nhánh" },
              { key: "faultyStatus", label: "Trạng thái" },
              { key: "classification", label: "Phân loại", render: (row) => getTechClassificationLabel(row.classification) },
              { key: "recommendation", label: "Đề xuất", render: (row) => getTechRecommendationLabel(row.recommendation) },
              { key: "inspectionFormCode", label: "Phiếu KT" },
              { key: "inspectedAt", label: "Cập nhật", render: (row) => dateTime(row.inspectedAt) },
            ]}
            emptyText="Chưa có lịch sử xử lý bảo hành."
          />
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Báo cáo số lượng lỗi theo sản phẩm</h2>
              <p>Tổng hợp nhanh số case lỗi, trạng thái xử lý và phân loại lỗi theo từng SKU.</p>
            </div>
          </div>
          <Table
            rows={techFaultyReportRows}
            columns={[
              { key: "productName", label: "Sản phẩm" },
              { key: "sku", label: "SKU" },
              { key: "totalCases", label: "Tổng lỗi" },
              { key: "pendingCases", label: "Đang mở" },
              { key: "resolvedCases", label: "Đã xử lý" },
              { key: "userErrorCount", label: "Lỗi người dùng" },
              { key: "technicalErrorCount", label: "Lỗi kỹ thuật" },
              { key: "manufacturerErrorCount", label: "Lỗi NSX" },
            ]}
            emptyText="Chưa có dữ liệu báo cáo lỗi theo sản phẩm."
          />
        </section>
      </section>
    );
  }

  return null;
}
