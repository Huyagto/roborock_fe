import styles from "@/shared/ui/admin/AdminSurface.module.css";

function getSelectableOptions(options, selectedIds, currentProductId) {
  return options.filter((option) => option.id === currentProductId || !selectedIds.has(option.id));
}

export default function OperationsTransferHubSection({
  transferForm,
  setTransferForm,
  warehouses,
  transferDestinationWarehouses,
  transferSourceProductOptions,
  transferSourceProductOptionMap,
  submitTransfer,
  loading,
  operationsTransferAvailabilityRows,
  Table,
  addTransferItem,
  removeTransferItem,
  updateTransferItem,
}) {
  const destinationOptions = Array.isArray(transferDestinationWarehouses) ? transferDestinationWarehouses : warehouses;
  const selectedIds = new Set(
    (transferForm.items || [])
      .map((item) => String(item.productId || ""))
      .filter(Boolean),
  );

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
              <button type="button" onClick={addTransferItem} disabled={loading || transferSourceProductOptions.length <= (transferForm.items || []).length}>Thêm sản phẩm</button>
            </div>
            <div className={styles.lineItemList}>
              {(transferForm.items || []).map((item, index) => {
                const currentProductId = String(item.productId || "");
                const rowSelectedIds = new Set([...selectedIds].filter((id) => id !== currentProductId));
                const selectableOptions = getSelectableOptions(transferSourceProductOptions, rowSelectedIds, currentProductId);
                const productMeta = transferSourceProductOptionMap.get(currentProductId);
                const maxQuantity = Number(productMeta?.availableQuantity || 0);

                return (
                  <article key={`ops-transfer-${index}`} className={styles.lineItemCard}>
                    <div className={styles.transferLineGrid}>
                      <label>
                        Sản phẩm
                        <select value={item.productId} onChange={(event) => updateTransferItem(index, "productId", event.target.value)}>
                          {selectableOptions.map((option) => (
                            <option key={option.id} value={option.id}>{option.product.name} ({option.product.sku})</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Tồn tại kho đi
                        <div className={styles.inventorySummary}>
                          <span>Khả dụng</span>
                          <strong>{maxQuantity}</strong>
                        </div>
                      </label>
                      <label>
                        Số lượng
                        <input type="number" min="1" max={maxQuantity || undefined} value={item.quantity} onChange={(event) => updateTransferItem(index, "quantity", event.target.value)} />
                      </label>
                      <div className={styles.formActions}>
                        <button type="button" onClick={() => removeTransferItem(index)} disabled={loading || (transferForm.items || []).length === 1}>
                          Xóa dòng
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            {!transferSourceProductOptions.length ? <div className={styles.emptyBox}>Kho đi hiện chưa có sản phẩm khả dụng để điều phối.</div> : null}
          </div>

          <label className={styles.fullSpan}>
            Ghi chú điều phối
            <textarea value={transferForm.note} onChange={(event) => setTransferForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: ưu tiên chuyển cho chi nhánh đang thiếu hàng để xử lý đơn tồn." />
          </label>
          {!destinationOptions.length ? <div className={styles.emptyBox}>Chưa có kho đích hợp lệ khác chi nhánh để điều phối.</div> : null}
          <div className={styles.formActions}>
            <button type="button" onClick={submitTransfer} disabled={loading || !transferSourceProductOptions.length || !destinationOptions.length}>Tạo yêu cầu chuyển kho</button>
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
