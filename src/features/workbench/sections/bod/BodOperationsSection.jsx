import styles from "../../views/RoleWorkbenchPage.module.css";

export default function BodOperationsSection({
  importForm,
  setImportForm,
  warehouses,
  procurementProductOptions,
  procurementProductOptionMap,
  submitProcurementRequest,
  loading,
  procurementRequests,
  Table,
  dateTime,
  importReceipts,
  operationsFaultyRows,
  updateFaultyStatus,
}) {
  const bodSupplierProcurementRows = procurementRequests
    .slice()
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  const selectedProductMeta = procurementProductOptionMap.get(String(importForm.productId || ""));

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tạo phiếu nhập hàng từ nhà cung cấp</h2>
            <p>Điều hành có thể tạo trực tiếp procurement đã duyệt để chuyển sang luồng nhập kho từ nhà cung cấp, mỗi yêu cầu một sản phẩm để dễ theo dõi.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Kho cần nhập
            <select value={importForm.warehouseId} onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
              ))}
            </select>
          </label>
          <label>
            Sản phẩm
            <select value={importForm.productId} onChange={(event) => setImportForm((current) => ({ ...current, productId: event.target.value }))}>
              {procurementProductOptions.map((option) => (
                <option key={option.id} value={option.id}>{option.product.name} ({option.product.sku})</option>
              ))}
            </select>
          </label>
          <label>
            NCC của sản phẩm
            <div className={styles.inventorySummary}>
              <span>Nhà cung cấp</span>
              <strong>{selectedProductMeta?.supplierName || "Chưa gắn NCC"}</strong>
            </div>
          </label>
          <label>
            Số lượng
            <input type="number" min="1" value={importForm.quantity} onChange={(event) => setImportForm((current) => ({ ...current, quantity: event.target.value }))} />
          </label>
          <label className={styles.fullSpan}>
            Ghi chú
            <textarea value={importForm.note} onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ghi rõ nhu cầu nhập cấp công ty và nhà cung cấp dự kiến." />
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={() => submitProcurementRequest("Đã tạo phiếu nhập hàng từ nhà cung cấp.")} disabled={loading}>Tạo phiếu nhập NCC</button>
          </div>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Theo dõi trạng thái nhập hàng từ nhà cung cấp</h2>
            <p>Theo dõi toàn bộ procurement và phiếu nhập kho đã phát sinh từ quyết định điều hành.</p>
          </div>
        </div>
        <Table
          rows={bodSupplierProcurementRows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "supplier", label: "NCC", render: (row) => row.supplier?.name || "-" },
            { key: "status", label: "Trạng thái" },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
          ]}
          emptyText="Chưa có phiếu nhập hàng nào."
        />
        <Table
          rows={importReceipts}
          columns={[
            { key: "id", label: "Phiếu nhập", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "supplier", label: "NCC", render: (row) => row.supplier?.name || "-" },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
            { key: "createdAt", label: "Nhập lúc", render: (row) => dateTime(row.createdAt) },
          ]}
          emptyText="Chưa có phiếu nhập kho nào."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Xử lý hàng lỗi cấp điều hành</h2>
            <p>Nhận case từ Operations Manager, duyệt phương án xử lý và quyết định gửi NCC hoặc hoàn tất case.</p>
          </div>
        </div>
        <Table
          rows={operationsFaultyRows}
          columns={[
            { key: "id", label: "Case", render: (row) => `#${row.id}` },
            { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || "-" },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "quantity", label: "SL" },
            { key: "status", label: "Trạng thái" },
            { key: "reporter", label: "Báo cáo bởi", render: (row) => row.reporter?.fullName || "-" },
            {
              key: "actions",
              label: "Phương án",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => updateFaultyStatus(row.id, "WARRANTY")} disabled={loading || row.status === "WARRANTY"}>Gửi NCC</button>
                  <button type="button" onClick={() => updateFaultyStatus(row.id, "DISPOSAL")} disabled={loading || row.status === "DISPOSAL"}>Tiêu hủy</button>
                  <button type="button" onClick={() => updateFaultyStatus(row.id, "RESOLVED")} disabled={loading || row.status === "RESOLVED"}>Hoàn tất</button>
                </div>
              ),
            },
          ]}
          emptyText="Chưa có case hàng lỗi nào cần điều hành xử lý."
        />
      </section>
    </section>
  );
}
