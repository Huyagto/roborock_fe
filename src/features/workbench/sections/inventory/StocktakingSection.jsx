import styles from "@/shared/ui/admin/AdminSurface.module.css";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";

export default function StocktakingSection({
  canCreateStocktake,
  canApproveStocktaking,
  stocktakingForm,
  setStocktakingForm,
  warehouses,
  currentInventoryProducts,
  submitStocktaking,
  loading,
  stocktakings,
  Table,
  dateTime,
  submitStocktakingReport,
  approveStocktakingReport,
  addStocktakingItem,
  removeStocktakingItem,
  updateStocktakingItem,
}) {
  const [view, setView] = useTaskView(["list", ...(canCreateStocktake ? ["create"] : [])]);
  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Chức năng kiểm kê"
        items={[
          { id: "list", label: `Danh sách kiểm kê (${stocktakings.length})` },
          ...(canCreateStocktake ? [{ id: "create", label: "Tạo đợt kiểm kê" }] : []),
        ]}
        onSelect={setView}
      />
      {canCreateStocktake && view === "create" ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Tạo đợt kiểm kê</h2>
              <p>Chọn kho, hệ thống tự lấy tồn hiện tại, bạn chỉ cần nhập tồn thực tế.</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label>
              Kho
              <select value={stocktakingForm.warehouseId} onChange={(event) => setStocktakingForm((current) => ({ ...current, warehouseId: event.target.value }))}>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                ))}
              </select>
            </label>

            <div className={styles.fullSpan}>
              <div className={styles.panelHeader}>
                <div>
                  <h3>Danh sách sản phẩm kiểm kê</h3>
                </div>
                <button type="button" onClick={addStocktakingItem} disabled={loading}>Thêm sản phẩm</button>
              </div>
              <div className={styles.lineItemList}>
                {(stocktakingForm.items || []).map((item, index) => (
                  <article key={`stocktaking-item-${index}`} className={styles.lineItemCard}>
                    <div className={styles.lineItemGrid}>
                      <label>
                        Sản phẩm
                        <select value={item.productId} onChange={(event) => updateStocktakingItem(index, "productId", event.target.value)}>
                          {currentInventoryProducts.map((product) => (
                            <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Tồn hệ thống
                        <input type="number" min="0" value={item.systemQuantity} readOnly />
                      </label>
                      <label>
                        Tồn thực tế
                        <input type="number" min="0" value={item.actualQuantity} onChange={(event) => updateStocktakingItem(index, "actualQuantity", event.target.value)} />
                      </label>
                      <div className={styles.formActions}>
                        <button type="button" onClick={() => removeStocktakingItem(index)} disabled={loading || (stocktakingForm.items || []).length === 1}>Xóa dòng</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <label className={styles.fullSpan}>
              Ghi chú
              <textarea value={stocktakingForm.note} onChange={(event) => setStocktakingForm((current) => ({ ...current, note: event.target.value }))} />
            </label>
            <div className={styles.formActions}>
              <button type="button" onClick={submitStocktaking} disabled={loading}>Tạo kiểm kê</button>
            </div>
          </div>
        </section>
      ) : null}

      {view === "list" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Kiểm kê</h2>
            <p>Danh sách đợt kiểm kê và trạng thái xác nhận.</p>
          </div>
        </div>
        <Table
          rows={stocktakings}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse.branch.name} / ${row.warehouse.name}` },
            { key: "status", label: "Trạng thái" },
            { key: "items", label: "Sai lệch", render: (row) => row.items.filter((item) => item.actualQuantity !== item.systemQuantity).length },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
            {
              key: "actions",
              label: "Báo cáo",
              render: (row) => (
                <div className={styles.inlineActions}>
                  {["DRAFT", "RECOUNT_REQUIRED"].includes(row.status) ? (
                    <button type="button" onClick={() => submitStocktakingReport(row.id)} disabled={loading}>Gửi supervisor</button>
                  ) : null}
                  {canApproveStocktaking && ["SUBMITTED", "STORE_REVIEWING", "CONFIRMED"].includes(row.status) ? (
                    <button type="button" onClick={() => approveStocktakingReport(row.id, row.status)} disabled={loading}>{row.status === "SUBMITTED" ? "Bắt đầu review" : row.status === "STORE_REVIEWING" ? "Xác nhận số kiểm kê" : "Post điều chỉnh tồn"}</button>
                  ) : null}
                  {row.status === "POSTED" ? "Đã post tồn kho" : null}
                </div>
              ),
            },
          ]}
        />
      </section> : null}
    </section>
  );
}

