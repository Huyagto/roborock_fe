import { useEffect, useMemo, useState } from "react";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

function getPickRequestTimestamp(item) {
  const value = item?.createdAt || item?.requestedAt || item?.updatedAt || item?.order?.createdAt || "";
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
}

export default function OutboundQueueSection({
  pickRequests,
  normalizeVietnameseText,
  money,
  completePickRequest,
  loading,
  dateTime,
  getWarehousePickRequestStatusLabel,
  transfers = [],
  updateTransferStatus,
  setActiveId,
}) {
  const [queueView, setQueueView] = useTaskView(
    ["supplier-inbound", "transfer-outbound", "transfer-inbound", "order-outbound"],
    "order-outbound",
    "queue",
  );
  const [selectedPickKey, setSelectedPickKey] = useState("");
  const [isPickDetailOpen, setIsPickDetailOpen] = useState(false);
  const [receiptQuantities, setReceiptQuantities] = useState({});
  const [supplierOrders, setSupplierOrders] = useState([]);
  const [supplierOrdersError, setSupplierOrdersError] = useState("");

  const sortedPickRequests = useMemo(
    () => [...(pickRequests || [])].sort((left, right) => getPickRequestTimestamp(left) - getPickRequestTimestamp(right)),
    [pickRequests],
  );

  const effectivePickKey = sortedPickRequests.some((item) => `${item.type}-${item.id}` === selectedPickKey)
    ? selectedPickKey
    : sortedPickRequests[0] ? `${sortedPickRequests[0].type}-${sortedPickRequests[0].id}` : "";
  const selectedPickRequest = sortedPickRequests.find((item) => `${item.type}-${item.id}` === effectivePickKey) || null;
  const transferOutboundRows = transfers.filter((item) => item.status === "WAITING_SOURCE_WAREHOUSE");
  const transferInboundRows = transfers.filter((item) => item.status === "IN_TRANSIT");
  const supplierInboundRows = supplierOrders.filter((order) => ["SUPPLIER_CONFIRMED", "PARTIALLY_RECEIVED"].includes(order.status));

  useEffect(() => {
    let active = true;
    workbenchApi.listPurchaseOrders().then((rows) => {
      if (active) setSupplierOrders(Array.isArray(rows) ? rows : []);
    }).catch((error) => {
      if (active) setSupplierOrdersError(error.message || "Không tải được đơn mua nhà cung cấp.");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isPickDetailOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") setIsPickDetailOpen(false);
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPickDetailOpen]);

  function confirmTransferInbound(transfer) {
    const items = (transfer.items || []).map((item) => {
      const key = `${transfer.id}-${item.product?.id || item.productId}`;
      const expected = Number(item.dispatchedQuantity || item.quantity);
      const quantity = Number(receiptQuantities[key] ?? expected);
      return { productId: Number(item.product?.id || item.productId), quantity, missingQuantity: Math.max(0, expected - quantity), discrepancyNote: quantity === expected ? undefined : "Số lượng thực nhận khác số lượng xuất" };
    });
    const hasDiscrepancy = items.some((item) => item.missingQuantity > 0);
    return updateTransferStatus(transfer.id, hasDiscrepancy ? "DISCREPANCY_REPORTED" : "COMPLETED", items, hasDiscrepancy ? "Chênh lệch số lượng thực nhận" : "");
  }

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={queueView}
        ariaLabel="Nhóm xử lý xuất nhập kho"
        items={[
          { id: "order-outbound", label: `Xuất đơn hàng (${sortedPickRequests.length})` },
          { id: "transfer-outbound", label: `Xuất điều chuyển (${transferOutboundRows.length})` },
          { id: "transfer-inbound", label: `Nhập điều chuyển (${transferInboundRows.length})` },
          { id: "supplier-inbound", label: `Nhập từ NCC (${supplierInboundRows.length})` },
        ]}
        onSelect={setQueueView}
      />

      {queueView === "supplier-inbound" ? <section className={styles.panel}>
        <div className={styles.panelHeader}><div><h2>Hàng nhập từ nhà cung cấp</h2><p>PO đã được nhà cung cấp xác nhận và đang chờ Warehouse lập phiếu kiểm đếm.</p></div></div>
        {supplierOrdersError ? <p role="alert">{supplierOrdersError}</p> : null}
        <div className={styles.listCards}>
          {supplierInboundRows.map((order) => (
            <article key={`supplier-po-${order.id}`} className={styles.ticketCard}>
              <div className={styles.ticketTop}><strong>{order.code || `PO #${order.id}`}</strong><span>Nhà cung cấp đã xác nhận</span></div>
              <p>{order.supplier?.name || "-"} → {order.warehouse?.branch?.name || "-"} / {order.warehouse?.name || "-"}</p>
              <div className={styles.ticketMeta}><span>{order.items?.length || 0} mặt hàng</span><span>{dateTime(order.confirmedAt || order.updatedAt)}</span></div>
              <div className={styles.queueItemList}>{(order.items || []).map((item) => <div className={styles.queueItemRow} key={item.id}><strong>{item.product?.name || "-"}</strong><span>SKU: {item.product?.sku || "-"}</span><span>Còn phải nhận: {Math.max(0, Number(item.orderedQuantity || 0) - Number(item.receivedQuantity || 0))}</span></div>)}</div>
              <div className={styles.formActions}><button type="button" onClick={() => setActiveId?.("outboundQueue")}>Mở phiếu xác nhận</button></div>
            </article>
          ))}
          {!supplierInboundRows.length && !supplierOrdersError ? <div className={styles.emptyBox}>Không có PO nhà cung cấp đang chờ nhập.</div> : null}
        </div>
      </section> : null}

      {queueView === "transfer-outbound" ? <section className={styles.panel}>
        <div className={styles.panelHeader}><div><h2>Phiếu xuất điều chuyển</h2><p>Kiểm tra tồn thực tế trước khi xác nhận. Hệ thống sẽ trừ tồn và tạo TRANSFER_OUT trong một transaction.</p></div></div>
        <div className={styles.listCards}>
          {transferOutboundRows.map((transfer) => (
            <article key={`transfer-out-${transfer.id}`} className={styles.ticketCard}>
              <div className={styles.ticketTop}><strong>Transfer #{transfer.id}</strong><span>{transfer.toWarehouse?.branch?.name || "-"}</span></div>
              <p>{transfer.fromWarehouse?.name || "-"} → {transfer.toWarehouse?.name || "-"}</p>
              <div className={styles.queueItemList}>{(transfer.items || []).map((item) => <div className={styles.queueItemRow} key={item.id}><strong>{item.product?.name || "-"}</strong><span>SKU: {item.product?.sku || "-"}</span><span>SL xuất: {item.approvedQuantity || item.quantity}</span></div>)}</div>
              <div className={styles.formActions}><button type="button" disabled={loading} onClick={() => updateTransferStatus(transfer.id, "IN_TRANSIT")}>Xác nhận xuất kho</button></div>
            </article>
          ))}
          {!transferOutboundRows.length ? <div className={styles.emptyBox}>Không có phiếu xuất điều chuyển đang chờ.</div> : null}
        </div>
      </section> : null}

      {queueView === "transfer-inbound" ? <section className={styles.panel}>
        <div className={styles.panelHeader}><div><h2>Phiếu nhập điều chuyển</h2><p>Nhập số lượng thực nhận theo từng dòng; tồn đích chỉ tăng sau khi xác nhận.</p></div></div>
        <div className={styles.listCards}>
          {transferInboundRows.map((transfer) => (
            <article key={`transfer-in-${transfer.id}`} className={styles.ticketCard}>
              <div className={styles.ticketTop}><strong>Transfer #{transfer.id}</strong><span>Từ {transfer.fromWarehouse?.branch?.name || "-"}</span></div>
              <div className={styles.queueItemList}>{(transfer.items || []).map((item) => {
                const key = `${transfer.id}-${item.product?.id || item.productId}`;
                return <label className={styles.queueItemRow} key={item.id}><strong>{item.product?.name || "-"} ({item.product?.sku || "-"})</strong><span>Dự kiến: {item.dispatchedQuantity || item.quantity}</span><input type="number" min="0" max={item.dispatchedQuantity || item.quantity} value={receiptQuantities[key] ?? item.dispatchedQuantity ?? item.quantity} onChange={(event) => setReceiptQuantities((current) => ({ ...current, [key]: event.target.value }))} /></label>;
              })}</div>
              <div className={styles.formActions}><button type="button" disabled={loading} onClick={() => confirmTransferInbound(transfer)}>Xác nhận đã nhận</button></div>
            </article>
          ))}
          {!transferInboundRows.length ? <div className={styles.emptyBox}>Không có phiếu nhập điều chuyển đang vận chuyển.</div> : null}
        </div>
      </section> : null}

      {queueView === "order-outbound" ? <>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yêu cầu lấy hàng</h2>
            <p>Warehouse xem danh sách đơn đang chờ lấy, mở chi tiết từng đơn rồi mới xác nhận xuất hàng để tránh thao tác mù.</p>
          </div>
        </div>

        {sortedPickRequests.length ? (
          <div className={styles.listCards}>
            {sortedPickRequests.map((item) => {
              const pickKey = `${item.type}-${item.id}`;
              const isSelected = pickKey === effectivePickKey;

              return (
                <article key={pickKey} className={styles.ticketCard}>
                  <div className={styles.ticketTop}>
                    <strong>{item.type === "pos" ? `POS #${item.id}` : `Online #${item.id}`}</strong>
                    <span>{getWarehousePickRequestStatusLabel(item)}</span>
                  </div>
                  <p>{item.branch?.name || "Chưa gắn chi nhánh"}</p>
                  <div className={styles.ticketMeta}>
                    <span>{item.items?.length || 0} mặt hàng</span>
                    <span>{money(item.totalAmount)}</span>
                    <span>{dateTime(item.createdAt || item.requestedAt || item.updatedAt)}</span>
                  </div>
                  <div className={styles.ticketActions}>
                    <ViewDetailsButton
                      label={`${isSelected ? "Đang xem" : "Xem"} chi tiết ${item.type === "pos" ? "đơn POS" : "đơn online"} #${item.id}`}
                      onClick={() => {
                        setSelectedPickKey(pickKey);
                        setIsPickDetailOpen(true);
                      }}
                      disabled={loading && isSelected}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className={styles.emptyBox}>Chưa có yêu cầu lấy hàng chờ warehouse xử lý.</div>
        )}
      </section>

      {isPickDetailOpen && selectedPickRequest ? (
      <div className={styles.auditLogModalOverlay} onClick={() => setIsPickDetailOpen(false)} role="presentation">
      <section className={styles.auditLogModal} onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="warehouse-pick-detail-title">
        <div className={styles.panelHeader}>
          <div>
            <h2 id="warehouse-pick-detail-title">Chi tiết yêu cầu lấy hàng</h2>
            <p>Xem đầy đủ thông tin đơn hàng, sản phẩm cần lấy và ghi chú trước khi xác nhận xuất kho.</p>
          </div>
          <button type="button" className={`${styles.secondaryActionButton} ${styles.modalCloseButton}`} onClick={() => setIsPickDetailOpen(false)} aria-label="Đóng chi tiết yêu cầu lấy hàng" autoFocus>×</button>
        </div>

          <div className={`${styles.stack} ${styles.auditLogDetail}`}>
            <div className={styles.orderDetailGrid}>
              <div className={styles.orderDetailBlock}>
                <span>Đơn hàng</span>
                <strong>{selectedPickRequest.type === "pos" ? `POS #${selectedPickRequest.id}` : `Online #${selectedPickRequest.id}`}</strong>
                <p>{getWarehousePickRequestStatusLabel(selectedPickRequest)}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Chi nhánh</span>
                <strong>{selectedPickRequest.branch?.name || "Chưa gắn chi nhánh"}</strong>
                <p>{dateTime(selectedPickRequest.createdAt || selectedPickRequest.requestedAt || selectedPickRequest.updatedAt)}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Tổng tiền</span>
                <strong>{money(selectedPickRequest.totalAmount)}</strong>
                <p>{selectedPickRequest.items?.length || 0} mặt hàng</p>
              </div>
            </div>

            <div className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>Ghi chú / thông tin giao hàng</strong>
              </div>
              <p>
                {selectedPickRequest.type === "online"
                  ? normalizeVietnameseText(selectedPickRequest.shippingAddress)
                  : normalizeVietnameseText(selectedPickRequest.note) || "Đơn tại quầy đã thanh toán."}
              </p>
            </div>

            <div className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>Danh sách sản phẩm cần lấy</strong>
              </div>
              {selectedPickRequest.items?.length ? (
                <div className={styles.queueItemList}>
                  {selectedPickRequest.items.map((item, index) => (
                    <div key={`${effectivePickKey}-item-${index}`} className={styles.queueItemRow}>
                      <strong>{item.product?.name || `Sản phẩm ${index + 1}`}</strong>
                      <span>SKU: {item.product?.sku || "-"}</span>
                      <span>SL: {item.quantity || 0}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.emptyBox}>Đơn này chưa có danh sách sản phẩm để xuất kho.</div>
              )}
            </div>

            <div className={styles.formActions}>
              <button type="button" onClick={() => completePickRequest(selectedPickRequest.type, selectedPickRequest.id)} disabled={loading}>
                {loading ? "Đang xác nhận..." : "Xác nhận xuất kho"}
              </button>
            </div>
          </div>
      </section>
      </div>
      ) : null}
      </> : null}
    </section>
  );
}
