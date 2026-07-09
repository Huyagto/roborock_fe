import styles from "../../views/RoleWorkbenchPage.module.css";

function getSelectableOptions(options, selectedIds, currentProductId) {
  return options.filter((option) => String(option.id) === String(currentProductId) || !selectedIds.has(String(option.id)));
}

function renderRequestSummary(row) {
  return (row.items || [])
    .slice(0, 2)
    .map((item) => `${item.product?.name || "San pham"} x${item.quantity || 0}`)
    .join(", ") || "-";
}

export default function WarehouseProcurementRequestSection({
  importForm,
  setImportForm,
  warehouses,
  procurementProductOptions,
  procurementProductOptionMap,
  addImportItem,
  removeImportItem,
  updateImportItem,
  submitSupervisorProcurementRequest,
  procurementRequests,
  Table,
  dateTime,
  loading,
}) {
  const selectedIds = new Set(
    (importForm.items || [])
      .map((item) => String(item.productId || ""))
      .filter(Boolean),
  );

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yeu cau nhap kho</h2>
            <p>Warehouse gui yeu cau bo sung hang cho kho chi nhanh. Supervisor duyet truoc, sau do Operations quyet dinh dieu chuyen noi bo hay trinh BOD nhap hang.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Kho can nhap
            <select value={importForm.warehouseId} onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.branch.name} / {warehouse.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Ghi chu
            <textarea
              value={importForm.note}
              onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))}
              placeholder="Vi du: kho chi nhanh sap het hang, da kiem tra khong con nguon dieu phoi noi bo."
            />
          </label>

          <div className={styles.fullSpan}>
            <div className={styles.panelHeader}>
              <div>
                <h3>San pham can nhap</h3>
              </div>
              <button type="button" onClick={addImportItem} disabled={loading || procurementProductOptions.length <= (importForm.items || []).length}>
                Them san pham
              </button>
            </div>

            <div className={styles.lineItemList}>
              {(importForm.items || []).map((item, index) => {
                const currentProductId = String(item.productId || "");
                const rowSelectedIds = new Set([...selectedIds].filter((id) => id !== currentProductId));
                const selectableOptions = getSelectableOptions(procurementProductOptions, rowSelectedIds, currentProductId);
                const productMeta = procurementProductOptionMap.get(currentProductId);

                return (
                  <article key={`warehouse-procurement-${index}`} className={styles.lineItemCard}>
                    <div className={styles.transferLineGrid}>
                      <label>
                        San pham
                        <select value={item.productId} onChange={(event) => updateImportItem(index, "productId", event.target.value)}>
                          {selectableOptions.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.product.name} ({option.product.sku})
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Nha cung cap
                        <div className={styles.inventorySummary}>
                          <span>NCC</span>
                          <strong>{productMeta?.supplierName || "Chua gan NCC"}</strong>
                        </div>
                      </label>
                      <label>
                        So luong
                        <input type="number" min="1" value={item.quantity} onChange={(event) => updateImportItem(index, "quantity", event.target.value)} />
                      </label>
                      <div className={styles.formActions}>
                        <button type="button" onClick={() => removeImportItem(index)} disabled={loading || (importForm.items || []).length === 1}>
                          Xoa dong
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className={styles.formActions}>
            <button type="button" onClick={submitSupervisorProcurementRequest} disabled={loading}>
              Gui supervisor duyet
            </button>
          </div>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Lich su yeu cau nhap kho</h2>
            <p>Theo doi tung yeu cau de biet dang o buoc supervisor, Operations hay da trinh BOD.</p>
          </div>
        </div>
        <Table
          rows={procurementRequests}
          columns={[
            { key: "id", label: "Ma", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "status", label: "Trang thai" },
            { key: "items", label: "Mat hang", render: (row) => row.items?.length || 0 },
            { key: "summary", label: "Chi tiet", render: (row) => renderRequestSummary(row) },
            { key: "createdAt", label: "Tao luc", render: (row) => dateTime(row.createdAt) },
          ]}
          emptyText="Chua co yeu cau nhap kho nao."
        />
      </section>
    </section>
  );
}
