import { useState } from "react";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import { getStocktakingStatusLabel } from "@/features/workbench/domain/statusLabels";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";
import useTaskView from "@/shared/hooks/useTaskView";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import Modal from "@/shared/ui/overlay/Modal";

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
  const [selectedId, setSelectedId] = useState(null);
  const selectedStocktaking = stocktakings.find((item) => Number(item.id) === Number(selectedId)) || null;
  const selectedDifferences = (selectedStocktaking?.items || []).filter((item) => Number(item.actualQuantity) !== Number(item.systemQuantity));
  const runSelectedAction = async () => {
    if (!selectedStocktaking) return;
    if (["DRAFT", "RECOUNT_REQUIRED"].includes(selectedStocktaking.status)) {
      await submitStocktakingReport(selectedStocktaking.id);
      return;
    }
    if (canApproveStocktaking && ["SUBMITTED", "STORE_REVIEWING", "CONFIRMED"].includes(selectedStocktaking.status)) {
      await approveStocktakingReport(selectedStocktaking.id, selectedStocktaking.status);
    }
  };
  const selectedActionLabel = !selectedStocktaking ? "" : ["DRAFT", "RECOUNT_REQUIRED"].includes(selectedStocktaking.status)
    ? "Gửi supervisor"
    : selectedStocktaking.status === "SUBMITTED" ? "Bắt đầu review"
      : selectedStocktaking.status === "STORE_REVIEWING" ? "Xác nhận số kiểm kê"
        : selectedStocktaking.status === "CONFIRMED" ? "Post điều chỉnh tồn"
          : "";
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
                <button type="button" onClick={addStocktakingItem} disabled={loading || (stocktakingForm.items || []).length >= currentInventoryProducts.length}>Thêm sản phẩm</button>
              </div>
              <div className={styles.lineItemList}>
                {(stocktakingForm.items || []).map((item, index) => (
                  <article key={`stocktaking-item-${index}`} className={styles.lineItemCard}>
                    <div className={styles.lineItemGrid}>
                      <label>
                        Sản phẩm
                        <select value={item.productId} onChange={(event) => updateStocktakingItem(index, "productId", event.target.value)}>
                          {currentInventoryProducts.map((product) => (
                            <option key={product.id} value={product.id} disabled={(stocktakingForm.items || []).some((row, rowIndex) => rowIndex !== index && String(row.productId) === String(product.id))}>{product.name} ({product.sku})</option>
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
            { key: "status", label: "Trạng thái", render: (row) => getStocktakingStatusLabel(row.status) },
            { key: "items", label: "Sai lệch", render: (row) => row.items.filter((item) => item.actualQuantity !== item.systemQuantity).length },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <ViewDetailsButton label={`Xem chi tiết kiểm kê #${row.id}`} onClick={() => setSelectedId(row.id)} disabled={loading} />
                </div>
              ),
            },
          ]}
        />
      </section> : null}
      <Modal
        open={Boolean(selectedStocktaking)}
        onClose={() => !loading && setSelectedId(null)}
        closeDisabled={loading}
        title={`Chi tiết kiểm kê #${selectedStocktaking?.id || ""}`}
        description="Đối chiếu từng sản phẩm trước khi gửi báo cáo hoặc xác nhận điều chỉnh tồn kho."
        className={styles.auditLogModal}
        bodyClassName={styles.auditLogDetail}
      >
        {selectedStocktaking ? <div className={styles.stack}>
          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}><span>Kho kiểm kê</span><strong>{selectedStocktaking.warehouse?.branch?.name || "-"} / {selectedStocktaking.warehouse?.name || "-"}</strong></div>
            <div className={styles.orderDetailBlock}><span>Trạng thái</span><strong>{getStocktakingStatusLabel(selectedStocktaking.status)}</strong></div>
            <div className={styles.orderDetailBlock}><span>Người tạo</span><strong>{selectedStocktaking.creator?.fullName || "-"}</strong><p>{dateTime(selectedStocktaking.createdAt)}</p></div>
            <div className={styles.orderDetailBlock}><span>Số dòng sai lệch</span><strong>{selectedDifferences.length}</strong></div>
          </div>
          <div className={styles.ticketCard}><div className={styles.ticketTop}><strong>Ghi chú kiểm kê</strong></div><p>{selectedStocktaking.note || "Không có ghi chú."}</p></div>
          <div className={styles.tableWrap}><table><thead><tr><th>Sản phẩm</th><th>SKU</th><th>Tồn hệ thống</th><th>Tồn thực tế</th><th>Chênh lệch</th></tr></thead><tbody>{selectedStocktaking.items.map((item) => { const delta = Number(item.actualQuantity) - Number(item.systemQuantity); return <tr key={item.id}><td>{item.product?.name || "-"}</td><td>{item.product?.sku || "-"}</td><td>{item.systemQuantity}</td><td>{item.actualQuantity}</td><td>{delta > 0 ? `+${delta}` : delta}</td></tr>; })}</tbody></table></div>
          <div className={styles.formActions}><button type="button" onClick={() => setSelectedId(null)} disabled={loading}>Đóng</button>{selectedActionLabel ? <button type="button" onClick={runSelectedAction} disabled={loading}>{loading ? "Đang xử lý..." : selectedActionLabel}</button> : null}</div>
        </div> : null}
      </Modal>
    </section>
  );
}

