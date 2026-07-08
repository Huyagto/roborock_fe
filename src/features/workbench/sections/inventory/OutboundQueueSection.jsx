import { useEffect, useMemo, useState } from "react";
import styles from "../../views/RoleWorkbenchPage.module.css";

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
}) {
  const [selectedPickKey, setSelectedPickKey] = useState("");

  const sortedPickRequests = useMemo(
    () => [...(pickRequests || [])].sort((left, right) => getPickRequestTimestamp(left) - getPickRequestTimestamp(right)),
    [pickRequests],
  );

  useEffect(() => {
    if (!sortedPickRequests.length) {
      setSelectedPickKey("");
      return;
    }

    setSelectedPickKey((current) => {
      if (current && sortedPickRequests.some((item) => `${item.type}-${item.id}` === current)) {
        return current;
      }
      return `${sortedPickRequests[0].type}-${sortedPickRequests[0].id}`;
    });
  }, [sortedPickRequests]);

  const selectedPickRequest = sortedPickRequests.find((item) => `${item.type}-${item.id}` === selectedPickKey) || sortedPickRequests[0] || null;

  return (
    <section className={styles.stack}>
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
              const isSelected = pickKey === selectedPickKey;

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
                    <button type="button" onClick={() => setSelectedPickKey(pickKey)} disabled={loading && isSelected}>
                      {isSelected ? "Đang xem chi tiết" : "Xem chi tiết"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className={styles.emptyBox}>Chưa có yêu cầu lấy hàng chờ warehouse xử lý.</div>
        )}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Chi tiết yêu cầu đang chọn</h2>
            <p>Xem đầy đủ thông tin đơn hàng, sản phẩm cần lấy và ghi chú trước khi xác nhận xuất kho.</p>
          </div>
        </div>

        {selectedPickRequest ? (
          <div className={styles.stack}>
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
                    <div key={`${selectedPickKey}-item-${index}`} className={styles.queueItemRow}>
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
                Xác nhận đã lấy hàng
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.emptyBox}>Chọn một yêu cầu lấy hàng để xem chi tiết.</div>
        )}
      </section>
    </section>
  );
}
