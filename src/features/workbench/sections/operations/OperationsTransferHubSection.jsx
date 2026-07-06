import styles from "../../views/RoleWorkbenchPage.module.css";

export default function OperationsTransferHubSection({
  transferForm,
  setTransferForm,
  warehouses,
  transferDestinationWarehouses,
  currentInventoryProducts,
  submitTransfer,
  loading,
  operationsTransferAvailabilityRows,
  Table,
  addTransferItem,
  removeTransferItem,
  updateTransferItem,
}) {
  const destinationOptions = transferDestinationWarehouses?.length ? transferDestinationWarehouses : warehouses;

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Điều phối chuyển kho liên chi nhánh</h2>
            <p>Kiểm tra chi nhánh nào còn hàng, tạo transfer và điều phối theo nhu cầu thực tế.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Kho đi
            <select value={transferForm.fromWarehouseId} onChange={(event) => setTransferForm((current) => ({ ...current, fromWarehouseId: event.target.value }))}>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
              ))}
            </select>
          </label>
          <label>
            Kho đến
            <select value={transferForm.toWarehouseId} onChange={(event) => setTransferForm((current) => ({ ...current, toWarehouseId: event.target.value }))}>
              {destinationOptions.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
              ))}
            </select>
          </label>

          <div className={styles.fullSpan}>
            <div className={styles.panelHeader}>
              <div>
                <h3>Danh sách sản phẩm chuyển</h3>
              </div>
              <button type="button" onClick={addTransferItem} disabled={loading}>Thêm sản phẩm</button>
            </div>
            <div className={styles.listCards}>
              {(transferForm.items || []).map((item, index) => (
                <article key={`ops-transfer-${index}`} className={styles.ticketCard}>
                  <div className={styles.formGrid}>
                    <label>
                      Sản phẩm
                      <select value={item.productId} onChange={(event) => updateTransferItem(index, "productId", event.target.value)}>
                        {currentInventoryProducts.map((product) => (
                          <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Số lượng
                      <input type="number" min="1" value={item.quantity} onChange={(event) => updateTransferItem(index, "quantity", event.target.value)} />
                    </label>
                    <div className={styles.formActions}>
                      <button type="button" onClick={() => removeTransferItem(index)} disabled={loading || (transferForm.items || []).length === 1}>
                        Xóa dòng
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <label className={styles.fullSpan}>
            Ghi chú điều phối
            <textarea value={transferForm.note} onChange={(event) => setTransferForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: ưu tiên chuyển cho chi nhánh đang thiếu hàng để xử lý đơn tồn." />
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={submitTransfer} disabled={loading}>Tạo yêu cầu chuyển kho</button>
          </div>
        </div>
        <Table
          rows={operationsTransferAvailabilityRows}
          columns={[
            { key: "branchName", label: "Chi nhánh còn hàng" },
            { key: "availableQuantity", label: "Khả dụng" },
            { key: "faultyQuantity", label: "Hàng lỗi" },
            { key: "warehouses", label: "Kho hiện có" },
          ]}
          emptyText="Chọn sản phẩm để xem chi nhánh nào còn hàng khả dụng."
        />
      </section>
    </section>
  );
}

