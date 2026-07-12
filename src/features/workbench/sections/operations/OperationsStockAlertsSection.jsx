import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function OperationsStockAlertsSection({ lowStockRows, operationsSlowMovingRows, Table, dateTime }) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Cảnh báo sắp hết hàng</h2>
            <p>Tách riêng danh sách SKU còn ít hơn hoặc bằng 5 đơn vị để ops xử lý nhanh.</p>
          </div>
        </div>
        <Table
          rows={lowStockRows}
          columns={[
            { key: "product", label: "Sản phẩm", render: (row) => `${row.product.name} (${row.product.sku})` },
            { key: "scope", label: "Phạm vi" },
            { key: "availableQuantity", label: "Khả dụng" },
            { key: "faultyQuantity", label: "Lỗi" },
          ]}
          emptyText="Chưa có cảnh báo sắp hết hàng."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Báo cáo tồn kho chậm luân chuyển</h2>
            <p>Các SKU đứng kho lâu được tách riêng để ops lên phương án xả hoặc điều phối.</p>
          </div>
        </div>
        <Table
          rows={operationsSlowMovingRows}
          columns={[
            { key: "product", label: "Sản phẩm", render: (row) => `${row.product.name} (${row.product.sku})` },
            { key: "scope", label: "Phạm vi" },
            { key: "availableQuantity", label: "Khả dụng" },
            { key: "agingDays", label: "Số ngày đứng kho" },
            { key: "updatedAt", label: "Lần cuối", render: (row) => dateTime(row.updatedAt) },
          ]}
          emptyText="Chưa có SKU chậm luân chuyển trong phạm vi đang xem."
        />
      </section>
    </section>
  );
}

