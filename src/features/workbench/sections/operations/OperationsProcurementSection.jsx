import styles from "../../views/RoleWorkbenchPage.module.css";

function getSelectableOptions(options, selectedIds, currentProductId) {
  return options.filter((option) => String(option.id) === String(currentProductId) || !selectedIds.has(String(option.id)));
}

export default function OperationsProcurementSection({
  operationsProcurementRows,
  Table,
  loading,
  updateProcurementStatusAction,
  importForm,
  setImportForm,
  warehouses,
  procurementProductOptions,
  procurementProductOptionMap,
  submitProcurementRequest,
  addImportItem,
  removeImportItem,
  updateImportItem,
}) {
  const selectedProductMeta = procurementProductOptionMap.get(String(importForm.productId || ""));
  const selectedIds = new Set(
    (importForm.items || [])
      .map((item) => String(item.productId || ""))
      .filter(Boolean),
  );

  const getRequestSupplierName = (request) => {
    if (request?.supplier?.name) return request.supplier.name;

    const firstProductId = request?.items?.[0]?.product?.id || request?.items?.[0]?.productId;
    if (!firstProductId) return "Chưa chọn";

    return procurementProductOptionMap.get(String(firstProductId))?.supplierName || "Chưa gắn NCC";
  };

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
            { key: "supplier", label: "Nhà cung cấp", render: (row) => getRequestSupplierName(row) },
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
            <p>Gộp nhiều sản phẩm cùng nhà cung cấp trong một yêu cầu và ẩn lại sản phẩm đã chọn ở các dòng sau.</p>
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
            NCC dòng đầu
            <div className={styles.inventorySummary}>
              <span>Nhà cung cấp</span>
              <strong>{selectedProductMeta?.supplierName || "Chưa gắn NCC"}</strong>
            </div>
          </label>

          <div className={styles.fullSpan}>
            <div className={styles.panelHeader}>
              <div>
                <h3>Sản phẩm cần nhập</h3>
              </div>
              <button type="button" onClick={addImportItem} disabled={loading || procurementProductOptions.length <= (importForm.items || []).length}>Thêm sản phẩm</button>
            </div>
            <div className={styles.lineItemList}>
              {(importForm.items || []).map((item, index) => {
                const currentProductId = String(item.productId || "");
                const rowSelectedIds = new Set([...selectedIds].filter((id) => id !== currentProductId));
                const selectableOptions = getSelectableOptions(procurementProductOptions, rowSelectedIds, currentProductId);
                const productMeta = procurementProductOptionMap.get(currentProductId);

                return (
                  <article key={`ops-procurement-${index}`} className={styles.lineItemCard}>
                    <div className={styles.transferLineGrid}>
                      <label>
                        Sản phẩm
                        <select value={item.productId} onChange={(event) => updateImportItem(index, "productId", event.target.value)}>
                          {selectableOptions.map((option) => (
                            <option key={option.id} value={option.id}>{option.product.name} ({option.product.sku})</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        NCC của sản phẩm
                        <div className={styles.inventorySummary}>
                          <span>Nhà cung cấp</span>
                          <strong>{productMeta?.supplierName || "Chưa gắn NCC"}</strong>
                        </div>
                      </label>
                      <label>
                        Số lượng
                        <input type="number" min="1" value={item.quantity} onChange={(event) => updateImportItem(index, "quantity", event.target.value)} />
                      </label>
                      <div className={styles.formActions}>
                        <button type="button" onClick={() => removeImportItem(index)} disabled={loading || (importForm.items || []).length === 1}>Xóa dòng</button>
                      </div>
                    </div>
                  </article>
                );
              })}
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
