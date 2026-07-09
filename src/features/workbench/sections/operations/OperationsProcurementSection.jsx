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
    if (!firstProductId) return "Chua chon";

    return procurementProductOptionMap.get(String(firstProductId))?.supplierName || "Chua gan NCC";
  };

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yeu cau nhap tu supervisor</h2>
            <p>Operations nhin day du nhu cau cua chi nhanh, roi quyet dinh dieu chuyen noi bo truoc hoac trinh BOD nhap hang tu nha cung cap.</p>
          </div>
        </div>
        <Table
          rows={operationsProcurementRows}
          columns={[
            { key: "id", label: "Ma", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho yeu cau", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "requester", label: "Nguoi tao", render: (row) => row.requester?.fullName || "-" },
            { key: "supplier", label: "Nha cung cap", render: (row) => getRequestSupplierName(row) },
            { key: "items", label: "Mat hang", render: (row) => row.items?.length || 0 },
            { key: "summary", label: "Chi tiet", render: (row) => renderRequestSummary(row) },
            { key: "status", label: "Trang thai" },
            {
              key: "actions",
              label: "Thao tac",
              render: (row) => (
                <div className={styles.inlineActions}>
                  {row.status === "SUPERVISOR_APPROVED" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => updateProcurementStatusAction(row.id, "OPS_REVIEWING", `Da nhan xu ly yeu cau nhap #${row.id}. Tiep theo Operations se dieu phoi noi bo hoac trinh BOD.`)}
                        disabled={loading}
                      >
                        Nhan xu ly
                      </button>
                      <button
                        type="button"
                        onClick={() => updateProcurementStatusAction(row.id, "WAITING_BOD_APPROVAL", `Da chuyen yeu cau nhap #${row.id} len BOD de xin nhap hang tu nha cung cap.`)}
                        disabled={loading}
                      >
                        Trinh BOD nhap hang
                      </button>
                      <button
                        type="button"
                        onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Da tu choi yeu cau nhap #${row.id}.`)}
                        disabled={loading}
                      >
                        Tu choi
                      </button>
                    </>
                  ) : null}
                  {row.status === "OPS_REVIEWING" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => updateProcurementStatusAction(row.id, "WAITING_BOD_APPROVAL", `Da chuyen yeu cau nhap #${row.id} len BOD de xin nhap hang tu nha cung cap.`)}
                        disabled={loading}
                      >
                        Trinh BOD nhap hang
                      </button>
                      <button
                        type="button"
                        onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Da tu choi yeu cau nhap #${row.id}.`)}
                        disabled={loading}
                      >
                        Tu choi
                      </button>
                    </>
                  ) : null}
                </div>
              ),
            },
          ]}
          emptyText="Chua co yeu cau nhap hang nao can Operations xu ly."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tao yeu cau nhap hang gui BOD</h2>
            <p>Chi dung khi Operations da xac dinh khong the dieu chuyen noi bo giua cac chi nhanh va can de BOD phe duyet nhap tu nha cung cap.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Kho can nhap
            <select value={importForm.warehouseId} onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
              ))}
            </select>
          </label>
          <label>
            NCC dong dau
            <div className={styles.inventorySummary}>
              <span>Nha cung cap</span>
              <strong>{selectedProductMeta?.supplierName || "Chua gan NCC"}</strong>
            </div>
          </label>

          <div className={styles.fullSpan}>
            <div className={styles.panelHeader}>
              <div>
                <h3>San pham can nhap</h3>
              </div>
              <button type="button" onClick={addImportItem} disabled={loading || procurementProductOptions.length <= (importForm.items || []).length}>Them san pham</button>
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
                        San pham
                        <select value={item.productId} onChange={(event) => updateImportItem(index, "productId", event.target.value)}>
                          {selectableOptions.map((option) => (
                            <option key={option.id} value={option.id}>{option.product.name} ({option.product.sku})</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        NCC cua san pham
                        <div className={styles.inventorySummary}>
                          <span>Nha cung cap</span>
                          <strong>{productMeta?.supplierName || "Chua gan NCC"}</strong>
                        </div>
                      </label>
                      <label>
                        So luong
                        <input type="number" min="1" value={item.quantity} onChange={(event) => updateImportItem(index, "quantity", event.target.value)} />
                      </label>
                      <div className={styles.formActions}>
                        <button type="button" onClick={() => removeImportItem(index)} disabled={loading || (importForm.items || []).length === 1}>Xoa dong</button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <label className={styles.fullSpan}>
            Ghi chu
            <textarea value={importForm.note} onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))} placeholder="Neu da kiem tra cac chi nhanh khac va khong the dieu phoi noi bo, ghi ro ly do tai day." />
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={() => submitProcurementRequest("Da tao yeu cau nhap hang gui BOD.")} disabled={loading}>Tao yeu cau gui BOD</button>
          </div>
        </div>
      </section>
    </section>
  );
}
