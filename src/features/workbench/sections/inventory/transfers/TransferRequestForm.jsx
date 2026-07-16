import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";

export default function TransferRequestForm({
  form,
  setForm,
  warehouses,
  destinations,
  productOptions,
  productMap,
  loading,
  onSubmit,
  onCancel,
  onAdd,
  onRemove,
  onUpdate,
}) {
  const selected = new Set((form.items || []).map((item) => String(item.productId || "")).filter(Boolean));

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h2>Tạo yêu cầu chuyển kho</h2>
          <p>Chọn tuyến và số lượng cần điều phối.</p>
        </div>
        {onCancel ? <button type="button" onClick={onCancel}>Quay lại danh sách</button> : null}
      </div>
      <div className={styles.formGrid}>
        <label>
          Kho đi
          <select
            value={form.fromWarehouseId}
            onChange={(event) => setForm((current) => ({ ...current, fromWarehouseId: event.target.value }))}
          >
            {warehouses.map((item) => <option key={item.id} value={item.id}>{item.branch.name} / {item.name}</option>)}
          </select>
        </label>
        <label>
          Kho đến
          <select
            value={form.toWarehouseId}
            onChange={(event) => setForm((current) => ({ ...current, toWarehouseId: event.target.value }))}
          >
            {destinations.map((item) => <option key={item.id} value={item.id}>{item.branch.name} / {item.name}</option>)}
          </select>
        </label>

        <div className={styles.fullSpan}>
          <div className={styles.panelHeader}>
            <h3>Sản phẩm chuyển kho</h3>
            <button type="button" onClick={onAdd} disabled={loading || productOptions.length <= (form.items || []).length}>
              Thêm sản phẩm
            </button>
          </div>
          <div className={styles.lineItemList}>
            {(form.items || []).map((line, index) => {
              const id = String(line.productId || "");
              const options = productOptions.filter((option) => option.id === id || !selected.has(option.id));
              const meta = productMap.get(id);
              return (
                <article key={`${id}-${index}`} className={styles.lineItemCard}>
                  <div className={styles.transferLineGrid}>
                    <label>
                      Sản phẩm
                      <select value={line.productId} onChange={(event) => onUpdate(index, "productId", event.target.value)}>
                        {options.map((option) => (
                          <option key={option.id} value={option.id}>{option.product.name} ({option.product.sku})</option>
                        ))}
                      </select>
                    </label>
                    <label>Khả dụng<span>{Number(meta?.availableQuantity || 0)}</span></label>
                    <label>
                      Số lượng
                      <input type="number" min="1" value={line.quantity} onChange={(event) => onUpdate(index, "quantity", event.target.value)} />
                    </label>
                    <div className={styles.formActions}>
                      <button type="button" onClick={() => onRemove(index)} disabled={loading || form.items.length === 1}>Xóa dòng</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <label className={styles.fullSpan}>
          Ghi chú
          <textarea value={form.note} onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))} />
        </label>
        <div className={styles.formActions}>
          <button type="button" onClick={onSubmit} disabled={loading || !productOptions.length || !destinations.length}>
            Tạo điều phối
          </button>
        </div>
      </div>
    </section>
  );
}
