import { FileText } from "lucide-react";
import styles from "../../views/RoleWorkbenchPage.module.css";

export default function TransfersSection({
  canPickOutbound,
  pickRequests,
  normalizeVietnameseText,
  money,
  completePickRequest,
  loading,
  canCreateTransfer,
  canUseSupervisorViews,
  transferForm,
  setTransferForm,
  warehouses,
  transferDestinationWarehouses,
  currentInventoryProducts,
  submitTransfer,
  transfers,
  Table,
  dateTime,
  exportTransferSlip,
  canApproveTransfer,
  updateTransferStatus,
  addTransferItem,
  removeTransferItem,
  updateTransferItem,
  getWarehousePickRequestStatusLabel,
}) {
  const destinationOptions = transferDestinationWarehouses?.length ? transferDestinationWarehouses : warehouses;

  return (
    <section className={styles.stack}>
      {canPickOutbound ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Yêu cầu lấy hàng</h2>
              <p>Đơn POS và đơn online đang chờ warehouse lấy hàng, trừ tồn và bàn giao.</p>
            </div>
          </div>
          <div className={styles.listCards}>
            {pickRequests.map((item) => (
              <article key={`${item.type}-${item.id}`} className={styles.ticketCard}>
                <div className={styles.ticketTop}>
                  <strong>{item.type === "pos" ? `POS #${item.id}` : `Online #${item.id}`}</strong>
                  <span>{getWarehousePickRequestStatusLabel(item)}</span>
                </div>
                <p>{item.type === "online" ? normalizeVietnameseText(item.shippingAddress) : normalizeVietnameseText(item.note) || "Đơn tại quầy đã thanh toán."}</p>
                <div className={styles.ticketMeta}>
                  <span>{item.branch?.name}</span>
                  <span>{item.items?.length || 0} mặt hàng</span>
                  <span>{money(item.totalAmount)}</span>
                </div>
                <div className={styles.ticketActions}>
                  <button type="button" onClick={() => completePickRequest(item.type, item.id)} disabled={loading}>
                    Xác nhận đã lấy hàng
                  </button>
                </div>
              </article>
            ))}
            {!pickRequests.length && <div className={styles.emptyBox}>Chưa có yêu cầu lấy hàng.</div>}
          </div>
        </section>
      ) : null}

      {canCreateTransfer || canUseSupervisorViews ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Tạo yêu cầu chuyển kho</h2>
              <p>{canUseSupervisorViews ? "Supervisor tạo yêu cầu chuyển kho gửi Operations Manager và theo dõi phản hồi." : "Warehouse staff và operations manager có thể tạo transfer mới."}</p>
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
      ) : null}

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Danh sách transfer</h2>
            <p>Theo dõi chuyển kho trong phạm vi được truy cập.</p>
          </div>
        </div>
        <Table
          rows={transfers}
          columns={[
            { key: "orderId", label: "Mã đơn", render: (row) => `#${row.orderId || row.id}` },
            { key: "route", label: "Tuyến", render: (row) => `${row.fromWarehouse.branch.name} -> ${row.toWarehouse.branch.name}` },
            { key: "status", label: "Trạng thái", render: (row) => row.status },
            { key: "items", label: "Mặt hàng", render: (row) => `${row.items.length} item` },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" className={styles.secondaryActionButton} onClick={() => exportTransferSlip(row)}>
                    <FileText size={14} strokeWidth={2} />
                  </button>
                  {canApproveTransfer && row.status === "PENDING" ? (
                    <>
                      <button type="button" onClick={() => updateTransferStatus(row.id, "APPROVED")} disabled={loading}>Duyệt</button>
                      <button type="button" onClick={() => updateTransferStatus(row.id, "REJECTED")} disabled={loading}>Từ chối</button>
                    </>
                  ) : null}
                  {canApproveTransfer && row.status === "APPROVED" ? (
                    <button type="button" onClick={() => updateTransferStatus(row.id, "COMPLETED")} disabled={loading}>Nhận hàng</button>
                  ) : null}
                </div>
              ),
            },
          ]}
          emptyText="Chưa có transfer."
        />
      </section>
    </section>
  );
}

