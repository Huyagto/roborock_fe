import styles from "../../views/RoleWorkbenchPage.module.css";

export default function OperationsProcurementSection({
  operationsProcurementRows,
  Table,
  loading,
  updateProcurementStatusAction,
  importForm,
  setImportForm,
  warehouses,
  suppliers,
  currentInventoryProducts,
  submitProcurementRequest,
  addImportItem,
  removeImportItem,
  updateImportItem,
}) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yêu cầu nhập từ Store Supervisor</h2>
            <p>Ops có thể duyệt xử lý nội bộ, chuyển tiếp lên BOD hoặc từ chối yêu cầu nhập.</p>
          </div>
        </div>
        <Table
          rows={operationsProcurementRows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho yêu cầu", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "requester", label: "Người tạo", render: (row) => row.requester?.fullName || "-" },
            { key: "status", label: "Trạng thái" },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  {row.status === "SUPERVISOR_APPROVED" ? (
                    <>
                      <button type="button" onClick={() => updateProcurementStatusAction(row.id, "OPS_REVIEWING", `Đã nhận xử lý yêu cầu nhập #${row.id}.`)} disabled={loading}>Duyệt xử lý</button>
                      <button type="button" onClick={() => updateProcurementStatusAction(row.id, "WAITING_BOD_APPROVAL", `Đã chuyển yêu cầu nhập #${row.id} lên BOD.`)} disabled={loading}>Gửi BOD</button>
                      <button type="button" onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)} disabled={loading}>Từ chối</button>
                    </>
                  ) : null}
                  {row.status === "OPS_REVIEWING" ? (
                    <>
                      <button type="button" onClick={() => updateProcurementStatusAction(row.id, "WAITING_BOD_APPROVAL", `Đã chuyển yêu cầu nhập #${row.id} lên BOD.`)} disabled={loading}>Gửi BOD</button>
                      <button type="button" onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)} disabled={loading}>Từ chối</button>
                    </>
                  ) : null}
                </div>
              ),
            },
          ]}
          emptyText="Chưa có yêu cầu nhập hàng nào cần Ops xử lý."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tạo yêu cầu nhập hàng gửi BOD</h2>
            <p>Dùng khi không chi nhánh nào đủ hàng để điều phối và cần quyết định nhập cấp công ty.</p>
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
                <h3>Danh sách mặt hàng cần nhập</h3>
              </div>
              <button type="button" onClick={addImportItem} disabled={loading}>Thêm sản phẩm</button>
            </div>
            <div className={styles.lineItemList}>
              {(importForm.items || []).map((item, index) => (
                <article key={`procurement-item-${index}`} className={styles.lineItemCard}>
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
            <textarea value={importForm.note} onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))} placeholder="Nêu rõ lý do thiếu hàng và phương án điều phối đã kiểm tra." />
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={() => submitProcurementRequest("Đã tạo yêu cầu nhập hàng gửi BOD.")} disabled={loading}>Tạo yêu cầu gửi BOD</button>
          </div>
        </div>
      </section>
    </section>
  );
}

