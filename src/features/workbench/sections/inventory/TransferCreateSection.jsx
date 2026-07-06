import styles from "../../views/RoleWorkbenchPage.module.css";

export default function TransferCreateSection({
  loading,
  canUseSupervisorViews,
  transferForm,
  setTransferForm,
  warehouses,
  transferDestinationWarehouses,
  currentInventoryProducts,
  submitTransfer,
  addTransferItem,
  removeTransferItem,
  updateTransferItem,
}) {
  const destinationOptions = transferDestinationWarehouses?.length ? transferDestinationWarehouses : warehouses;

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h2>Tạo yêu cầu chuyển kho</h2>
          <p>{canUseSupervisorViews ? "Supervisor tạo yêu cầu chuyển kho gửi Operations Manager và theo dõi phản hồi." : "Warehouse staff và operations manager có thể tạo transfer mới mà không bị lẫn với luồng lấy hàng."}</p>
        </div>
      </div>
      <div className={styles.formGrid}>
        <label>
          Kho đi
          <select value={transferForm.fromWarehouseId} onChange={(event) => setTransferForm((current) => ({ ...current, fromWarehouseId: event.target.value }))}>
            {warehouses.map((warehouse) => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.branch.name} / {warehouse.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Kho đến
          <select value={transferForm.toWarehouseId} onChange={(event) => setTransferForm((current) => ({ ...current, toWarehouseId: event.target.value }))}>
            {destinationOptions.map((warehouse) => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.branch.name} / {warehouse.name}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.fullSpan}>
          <div className={styles.panelHeader}>
            <div>
              <h3>Sản phẩm chuyển kho</h3>
            </div>
            <button type="button" onClick={addTransferItem} disabled={loading}>Thêm sản phẩm</button>
          </div>
          <div className={styles.lineItemList}>
            {(transferForm.items || []).map((item, index) => (
              <article key={`transfer-item-${index}`} className={styles.lineItemCard}>
                <div className={styles.lineItemGrid}>
                  <label>
                    Sản phẩm
                    <select value={item.productId} onChange={(event) => updateTransferItem(index, "productId", event.target.value)}>
                      {currentInventoryProducts.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} ({product.sku})
                        </option>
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
          Ghi chú
          <textarea value={transferForm.note} onChange={(event) => setTransferForm((current) => ({ ...current, note: event.target.value }))} />
        </label>
        <div className={styles.formActions}>
          <button type="button" onClick={submitTransfer} disabled={loading}>
            Tạo transfer
          </button>
        </div>
      </div>
    </section>
  );
}
