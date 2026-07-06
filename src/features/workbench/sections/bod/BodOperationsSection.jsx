import styles from "../../views/RoleWorkbenchPage.module.css";

export default function BodOperationsSection({
  importForm,
  setImportForm,
  warehouses,
  suppliers,
  currentInventoryProducts,
  submitProcurementRequest,
  loading,
  procurementRequests,
  Table,
  dateTime,
  importReceipts,
  operationsFaultyRows,
  updateFaultyStatus,
  addImportItem,
  removeImportItem,
  updateImportItem,
}) {
  const bodSupplierProcurementRows = procurementRequests
    .slice()
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tạo phiếu nhập hàng từ nhà cung cấp</h2>
            <p>Điều hành có thể tạo trực tiếp procurement đã duyệt để chuyển sang luồng nhập kho từ nhà cung cấp.</p>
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
            Nhà cung cấp
            <select value={importForm.supplierId} onChange={(event) => setImportForm((current) => ({ ...current, supplierId: event.target.value }))}>
              <option value="">Chưa chọn</option>
              {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
            </select>
          </label>

          <div className={styles.fullSpan}>
            <div className={styles.panelHeader}>
              <div>
                <h3>Danh sách sản phẩm nhập</h3>
              </div>
              <button type="button" onClick={addImportItem} disabled={loading}>Thêm sản phẩm</button>
            </div>
            <div className={styles.lineItemList}>
              {(importForm.items || []).map((item, index) => (
                <article key={`bod-procurement-item-${index}`} className={styles.lineItemCard}>
                  <div className={styles.lineItemGrid}>
                    <label>
                      Sản phẩm
                      <select value={item.productId} onChange={(event) => updateImportItem(index, "productId", event.target.value)}>
                        {currentInventoryProducts.map((product) => (
                          <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Số lượng
                      <input type="number" min="1" value={item.quantity} onChange={(event) => updateImportItem(index, "quantity", event.target.value)} />
                    </label>
                    <label>
                      Giá dự kiến
                      <input type="number" min="0" value={item.importPrice} onChange={(event) => updateImportItem(index, "importPrice", event.target.value)} placeholder="Có thể để trống" />
                    </label>
                    <div className={styles.formActions}>
                      <button type="button" onClick={() => removeImportItem(index)} disabled={loading || (importForm.items || []).length === 1}>Xóa dòng</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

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

