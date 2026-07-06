import { BellDot, RefreshCcw } from "lucide-react";
import styles from "../../views/RoleWorkbenchPage.module.css";

export default function NotificationsSection({
  title,
  description,
  notifications,
  getNotificationTitle,
  getNotificationBody,
  dateTime,
  markNotificationRead,
  loading,
  onRefresh,
}) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          {onRefresh ? (
            <div className={styles.inlineActions}>
              <button type="button" onClick={onRefresh} disabled={loading}>
                <RefreshCcw size={14} strokeWidth={2} />
              </button>
            </div>
          ) : null}
        </div>
        <div className={styles.notificationListPanel}>
          {notifications.map((item) => (
            <article key={item.id} className={`${styles.notificationCard} ${!item.readAt && item.isRead !== true ? styles.notificationCardUnread : ""}`}>
              <div className={styles.notificationCardHeader}>
                <div>
                  <strong>{getNotificationTitle(item)}</strong>
                  <span>{item.actor?.fullName || item.sender?.fullName || "Hệ thống"}</span>
                </div>
                {!item.readAt && item.isRead !== true ? <BellDot size={16} strokeWidth={2} /> : null}
              </div>
              <p>{getNotificationBody(item) || "Thông báo này chưa có mô tả chi tiết."}</p>
              <div className={styles.ticketMeta}>
                <span>{dateTime(item.createdAt)}</span>
                {!item.readAt && item.isRead !== true ? (
                  <button type="button" onClick={() => markNotificationRead(item.id)} disabled={loading}>Đánh dấu đã đọc</button>
                ) : (
                  <span>Đã đọc</span>
                )}
              </div>
            </article>
          ))}
          {!notifications.length ? <div className={styles.emptyBox}>Chưa có thông báo nội bộ nào.</div> : null}
        </div>
      </section>
    </section>
  );
}

