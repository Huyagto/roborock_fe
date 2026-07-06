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
  const sortedPickRequests = [...(pickRequests || [])].sort((left, right) => getPickRequestTimestamp(left) - getPickRequestTimestamp(right));
  const currentPickRequest = sortedPickRequests[0] || null;
  const waitingPickRequests = sortedPickRequests.slice(1);

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yêu cầu lấy hàng đang xử lý</h2>
            <p>Hệ thống vẫn ưu tiên đơn cũ nhất lên đầu, nhưng warehouse có thể chủ động xử lý các đơn khác khi cần thay vì bị khóa cứng toàn bộ hàng chờ.</p>
          </div>
        </div>
        {currentPickRequest ? (
          <div className={styles.queueFocusWrap}>
            <article className={`${styles.ticketCard} ${styles.queueFocusCard}`}>
              <div className={styles.queueFocusTop}>
                <div className={styles.ticketTop}>
                  <strong>{currentPickRequest.type === "pos" ? `POS #${currentPickRequest.id}` : `Online #${currentPickRequest.id}`}</strong>
                  <span>{getWarehousePickRequestStatusLabel(currentPickRequest)}</span>
                </div>
                <div className={styles.queueFocusMeta}>
                  <span>Ưu tiên hiện tại</span>
                  <strong>{dateTime(currentPickRequest.createdAt || currentPickRequest.requestedAt || currentPickRequest.updatedAt)}</strong>
                </div>
              </div>
              <p>
                {currentPickRequest.type === "online"
                  ? normalizeVietnameseText(currentPickRequest.shippingAddress)
                  : normalizeVietnameseText(currentPickRequest.note) || "Đơn tại quầy đã thanh toán."}
              </p>
              <div className={styles.ticketMeta}>
                <span>{currentPickRequest.branch?.name || "Chưa gắn chi nhánh"}</span>
                <span>{currentPickRequest.items?.length || 0} mặt hàng</span>
                <span>{money(currentPickRequest.totalAmount)}</span>
              </div>
              {currentPickRequest.items?.length ? (
                <div className={styles.queueItemList}>
                  {currentPickRequest.items.map((item, index) => (
                    <div key={`${currentPickRequest.type}-${currentPickRequest.id}-item-${index}`} className={styles.queueItemRow}>
                      <strong>{item.product?.name || item.name || `Sản phẩm ${index + 1}`}</strong>
                      <span>SL: {item.quantity || 0}</span>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className={styles.ticketActions}>
                <button type="button" onClick={() => completePickRequest(currentPickRequest.type, currentPickRequest.id)} disabled={loading}>
                  Xác nhận đã lấy hàng
                </button>
              </div>
            </article>
          </div>
        ) : (
          <div className={styles.emptyBox}>Chưa có yêu cầu lấy hàng chờ warehouse xử lý.</div>
        )}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Hàng chờ kế tiếp</h2>
            <p>{waitingPickRequests.length ? "Các đơn bên dưới vẫn được giữ thứ tự ưu tiên, nhưng không còn bị chặn cứng thao tác khi đơn đầu chưa xác nhận." : "Không còn đơn nào xếp hàng phía sau."}</p>
          </div>
        </div>
        {waitingPickRequests.length ? (
          <div className={styles.queueWaitingList}>
            {waitingPickRequests.map((item, index) => (
              <article key={`${item.type}-${item.id}`} className={`${styles.ticketCard} ${styles.queueWaitingCard}`}>
                <div className={styles.ticketTop}>
                  <strong>{index + 2}. {item.type === "pos" ? `POS #${item.id}` : `Online #${item.id}`}</strong>
                  <span>{getWarehousePickRequestStatusLabel(item)}</span>
                </div>
                <p>
                  {item.type === "online"
                    ? normalizeVietnameseText(item.shippingAddress)
                    : normalizeVietnameseText(item.note) || "Đơn tại quầy đã thanh toán."}
                </p>
                <div className={styles.ticketMeta}>
                  <span>{item.branch?.name || "Chưa gắn chi nhánh"}</span>
                  <span>{item.items?.length || 0} mặt hàng</span>
                  <span>{dateTime(item.createdAt || item.requestedAt || item.updatedAt)}</span>
                </div>
                <div className={styles.ticketActions}>
                  <button type="button" onClick={() => completePickRequest(item.type, item.id)} disabled={loading}>
                    Xác nhận đã lấy hàng
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.emptyBox}>Không còn đơn nào trong hàng chờ.</div>
        )}
      </section>
    </section>
  );
}
