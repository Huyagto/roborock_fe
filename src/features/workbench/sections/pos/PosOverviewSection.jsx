import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function PosOverviewSection({
  shifts,
  myPosOrders,
  pendingPosPickOrders,
  returnWarrantyRows,
  unreadNotificationsCount,
  notifications,
  branches,
  getPosOrderStatusLabel,
  getNotificationTitle,
  getNotificationBody,
  dateTime,
}) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Dashboard cá nhân POS</h2>
            <p>Theo dõi ca làm việc, đơn do bạn phụ trách và các việc cần xử lý tại quầy.</p>
          </div>
        </div>
        <div className={styles.metricGrid}>
          {/* <article className={styles.metricCard}>
            <span>Ca đang mở</span>
            <strong>{shifts.filter((shift) => shift.status === "OPEN").length}</strong>
          </article> */}
          <article className={styles.metricCard}>
            <span>Đơn của tôi</span>
            <strong>{myPosOrders.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Chờ thanh toán</span>
            <strong>{myPosOrders.filter((order) => order.status === "PENDING_PAYMENT").length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Chờ kho lấy hàng</span>
            <strong>{pendingPosPickOrders.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Yêu cầu hậu mãi</span>
            <strong>{returnWarrantyRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Thông báo chưa đọc</span>
            <strong>{unreadNotificationsCount}</strong>
          </article>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Cần xử lý ngay</h2>
            <p>Những việc gần nhất liên quan tới thanh toán, giao kho và thông báo nội bộ.</p>
          </div>
        </div>
        <div className={styles.listCards}>
          {pendingPosPickOrders.slice(0, 2).map((order) => (
            <article key={`pick-${order.id}`} className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>Đơn #{order.id}</strong>
                <span>{getPosOrderStatusLabel(order.status)}</span>
              </div>
              <p>{(order.items || []).map((item) => item.product?.name).filter(Boolean).join(", ") || "Đơn tại quầy"}</p>
              <div className={styles.ticketMeta}>
                <span>{order.branch?.name || branches[0]?.name || "-"}</span>
                <span>{dateTime(order.createdAt)}</span>
              </div>
            </article>
          ))}
          {notifications.slice(0, 2).map((item) => (
            <article key={`note-${item.id}`} className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>{getNotificationTitle(item)}</strong>
                <span>{item.readAt || item.isRead ? "Đã đọc" : "Mới"}</span>
              </div>
              <p>{getNotificationBody(item) || "Thông báo nội bộ cho POS staff."}</p>
              <div className={styles.ticketMeta}>
                <span>{item.actor?.fullName || item.sender?.fullName || "Hệ thống"}</span>
                <span>{dateTime(item.createdAt)}</span>
              </div>
            </article>
          ))}
          {!pendingPosPickOrders.length && !notifications.length ? (
            <div className={styles.emptyBox}>Hiện chưa có tác vụ nào cần theo dõi.</div>
          ) : null}
        </div>
      </section>
    </section>
  );
}

