import styles from "../../views/RoleWorkbenchPage.module.css";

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
}) {
  const selectedProductMeta = procurementProductOptionMap.get(String(importForm.productId || ""));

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
            { key: "supplier", label: "Nhà cung cấp", render: (row) => row.supplier?.name || "Chưa chọn" },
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
            <p>Mỗi yêu cầu chỉ tạo cho một sản phẩm để dễ gộp theo nhà cung cấp và tránh nhập nhiều dòng cùng lúc trên FE.</p>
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
            Sản phẩm
            <select value={importForm.productId} onChange={(event) => setImportForm((current) => ({ ...current, productId: event.target.value }))}>
              {procurementProductOptions.map((option) => (
                <option key={option.id} value={option.id}>{option.product.name} ({option.product.sku})</option>
              ))}
            </select>
          </label>
          <label>
            NCC của sản phẩm
            <div className={styles.inventorySummary}>
              <span>Nhà cung cấp</span>
              <strong>{selectedProductMeta?.supplierName || "Chưa gắn NCC"}</strong>
            </div>
          </label>
          <label>
            Số lượng
            <input type="number" min="1" value={importForm.quantity} onChange={(event) => setImportForm((current) => ({ ...current, quantity: event.target.value }))} />
          </label>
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
