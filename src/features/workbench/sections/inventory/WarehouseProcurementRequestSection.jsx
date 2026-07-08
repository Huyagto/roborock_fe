import styles from "../../views/RoleWorkbenchPage.module.css";

function getSelectableOptions(options, selectedIds, currentProductId) {
  return options.filter((option) => String(option.id) === String(currentProductId) || !selectedIds.has(String(option.id)));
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
            <h2>Yêu cầu nhập kho</h2>
            <p>Warehouse tạo yêu cầu bổ sung hàng cho kho của chi nhánh, supervisor sẽ duyệt trước khi chuyển tiếp lên Operations.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Kho cần nhập
            <select value={importForm.warehouseId} onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.branch.name} / {warehouse.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Ghi chú
            <textarea value={importForm.note} onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: kho chi nhánh sắp hết hàng cho đơn cuối tuần, đã kiểm tra không còn nguồn điều phối nội bộ." />
          </label>

          <div className={styles.fullSpan}>
            <div className={styles.panelHeader}>
              <div>
                <h3>Sản phẩm cần nhập</h3>
              </div>
              <button type="button" onClick={addImportItem} disabled={loading || procurementProductOptions.length <= (importForm.items || []).length}>
                Thêm sản phẩm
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
                        Sản phẩm
                        <select value={item.productId} onChange={(event) => updateImportItem(index, "productId", event.target.value)}>
                          {selectableOptions.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.product.name} ({option.product.sku})
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Nhà cung cấp
                        <div className={styles.inventorySummary}>
                          <span>NCC</span>
                          <strong>{productMeta?.supplierName || "Chưa gắn NCC"}</strong>
                        </div>
                      </label>
                      <label>
                        Số lượng
                        <input type="number" min="1" value={item.quantity} onChange={(event) => updateImportItem(index, "quantity", event.target.value)} />
                      </label>
                      <div className={styles.formActions}>
                        <button type="button" onClick={() => removeImportItem(index)} disabled={loading || (importForm.items || []).length === 1}>
                          Xóa dòng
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
              Gửi supervisor duyệt
            </button>
          </div>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Lịch sử yêu cầu nhập kho</h2>
            <p>Theo dõi các yêu cầu đã gửi để biết supervisor hay Operations đang xử lý tới bước nào.</p>
          </div>
        </div>
        <Table
          rows={procurementRequests}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "status", label: "Trạng thái" },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
          ]}
          emptyText="Chưa có yêu cầu nhập kho nào."
        />
      </section>
    </section>
  );
}
