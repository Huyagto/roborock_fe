import { useMemo, useState } from "react";
import { BellDot } from "lucide-react";
import { getStocktakingNotificationActionUrl } from "@/features/notifications/logic/notificationActionRoute";
import { PaginationControls, useClientPagination } from "@/shared/ui/admin/AdminDataTable";
import styles from "@/features/customer-care/styles/CustomerCare.module.css";

function isNotificationRead(item) {
  return Boolean(item?.readAt) || item?.isRead === true || item?.status === "READ";
}

export default function NotificationsSection({
  notifications,
  getNotificationTitle,
  getNotificationBody,
  dateTime,
  markNotificationRead,
  markAllNotificationsRead,
  loading,
  roleScope,
  hideWorkflowActions = false,
}) {
  const [readFilter, setReadFilter] = useState("all");

  const unreadCount = useMemo(
    () => notifications.filter((item) => !isNotificationRead(item)).length,
    [notifications],
  );
  const readCount = notifications.length - unreadCount;

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const read = isNotificationRead(item);
      if (readFilter === "read") return read;
      if (readFilter === "unread") return !read;
      return true;
    });
  }, [notifications, readFilter]);
  const pagination = useClientPagination(filteredNotifications);

  const selectFilter = (nextFilter) => {
    setReadFilter(nextFilter);
    pagination.setPage(1);
  };

  return (
    <section className={styles.stack}>
      <section className={`${styles.panel} ${styles.notificationPagePanel}`}>
        <div className={styles.notificationToolbar}>
          <div className={styles.segmented}>
            <button
              type="button"
              className={readFilter === "all" ? styles.segmentedActive : styles.segmentedButton}
              onClick={() => selectFilter("all")}
            >
              Tất cả ({notifications.length})
            </button>
            <button
              type="button"
              className={readFilter === "unread" ? styles.segmentedActive : styles.segmentedButton}
              onClick={() => selectFilter("unread")}
            >
              Chưa đọc ({unreadCount})
            </button>
            <button
              type="button"
              className={readFilter === "read" ? styles.segmentedActive : styles.segmentedButton}
              onClick={() => selectFilter("read")}
            >
              Đã đọc ({readCount})
            </button>
          </div>
          {unreadCount > 0 ? (
            <div className={styles.inlineActions}>
              <button type="button" onClick={markAllNotificationsRead} disabled={loading}>
                Đánh dấu tất cả đã đọc
              </button>
            </div>
          ) : null}
        </div>

        <div className={styles.notificationListPanel}>
          {pagination.pagedItems.map((item) => {
            const read = isNotificationRead(item);
            const notificationText = `${item.title || ""} ${item.message || ""}`;
            const warehouseOrderActionUrl = /(?:POS|online order|đơn online).*(?:lấy hàng|xuất hàng)|(?:lấy hàng|xuất hàng).*(?:POS|online order|đơn online)/i.test(notificationText)
              ? "/staff/warehouse-staff?section=outboundQueue&queue=orders"
              : "";
            const supplierReturnWarehouseActionUrl = item.entityType === "SUPPLIER_RETURN_CASE" && String(item.actionUrl || "").startsWith("/staff/warehouse-staff")
              ? "/staff/warehouse-staff?section=repairs&view=supplierReturn&supplier-return=tracking"
              : "";
            const stocktakingActionUrl = getStocktakingNotificationActionUrl(item, roleScope);
            const externalRepairWarehouseActionUrl = roleScope === "warehouse-staff"
              && item.entityType === "AFTER_SALES_CASE"
              && /sửa ngoài|sửa chữa mock|đơn vị sửa chữa/i.test(notificationText)
              ? "/staff/warehouse-staff?section=repairs&view=externalRepairs"
              : "";
            const resolvedActionUrl = supplierReturnWarehouseActionUrl
              || externalRepairWarehouseActionUrl
              || item.actionUrl
              || stocktakingActionUrl
              || warehouseOrderActionUrl;

            return (
              <article key={item.id} className={`${styles.notificationCard} ${!read ? styles.notificationCardUnread : ""}`}>
                <div className={styles.notificationCardHeader}>
                  <div>
                    <strong>{getNotificationTitle(item)}</strong>
                    <span>{item.actor?.fullName || item.sender?.fullName || "Hệ thống"}</span>
                  </div>
                  {!read ? <BellDot size={16} strokeWidth={2} /> : null}
                </div>
                <p>{getNotificationBody(item) || "Thông báo này chưa có mô tả chi tiết."}</p>
                <small className={styles.notificationTime}>
                  Tạo lúc: {dateTime(item.createdAt)}
                </small>
                <div className={styles.notificationFooter}>
                  {!hideWorkflowActions && resolvedActionUrl ? (
                    <button className={styles.notificationOpenAction} type="button" onClick={async () => {
                      if (!read) await markNotificationRead(item.id);
                      const actionUrl = item.title === "Chờ nhận hàng lỗi từ Technical"
                        ? "/staff/warehouse-staff?section=repairs"
                        : resolvedActionUrl;
                      window.location.assign(actionUrl);
                    }} disabled={loading}>Mở nghiệp vụ</button>
                  ) : null}
                  <div className={styles.notificationReadAction}>
                    {!read ? (
                      <button type="button" onClick={() => markNotificationRead(item.id)} disabled={loading}>Đánh dấu đã đọc</button>
                    ) : (
                      <span>Đã đọc</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          {!filteredNotifications.length ? <div className={styles.emptyBox}>Không có thông báo phù hợp với bộ lọc.</div> : null}
        </div>
        <PaginationControls {...pagination} onPageChange={pagination.setPage} />
      </section>
    </section>
  );
}
