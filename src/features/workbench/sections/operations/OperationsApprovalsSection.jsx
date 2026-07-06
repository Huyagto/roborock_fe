import { BellDot } from "lucide-react";
import styles from "../../views/RoleWorkbenchPage.module.css";

export default function OperationsApprovalsSection({
  transfers,
  operationsProcurementRows,
  notifications,
  operationsFaultyRows,
  setActiveId,
  formatCountBadge,
  dateTime,
  Table,
  loading,
  updateTransferStatus,
  getNotificationTitle,
  getNotificationBody,
  markNotificationRead,
}) {
  const pendingTransferRows = transfers.filter((row) => String(row.status || "") === "APPROVED");
  const actionableProcurementRows = operationsProcurementRows.filter((row) => ["SUPERVISOR_APPROVED", "OPS_REVIEWING"].includes(String(row.status || "")));

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Trung tâm chờ xử lý</h2>
            <p>Chỉ giữ các đầu việc ops đang cần thao tác để màn phê duyệt ngắn và dễ đọc hơn.</p>
          </div>
        </div>
        <div className={styles.metricGrid}>
          <article className={styles.metricCard}>
            <span>Transfer chờ hoàn tất</span>
            <strong>{pendingTransferRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Yêu cầu nhập cần quyết định</span>
            <strong>{actionableProcurementRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Thông báo chưa đọc</span>
            <strong>{notifications.filter((item) => !item.readAt && item.isRead !== true).length}</strong>
          </article>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Transfer chờ xác nhận</h2>
            <p>Chỉ hiển thị các transfer đã duyệt và đang chờ ops chốt hoàn tất.</p>
          </div>
        </div>
        <Table
          rows={pendingTransferRows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "route", label: "Tuyến", render: (row) => `${row.fromWarehouse.branch.name} -> ${row.toWarehouse.branch.name}` },
            { key: "status", label: "Trạng thái" },
            { key: "items", label: "Mặt hàng", render: (row) => `${row.items.length} item` },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => updateTransferStatus(row.id, "COMPLETED")} disabled={loading}>
                    Xác nhận hoàn tất
                  </button>
                </div>
              ),
            },
          ]}
          emptyText="Chưa có transfer nào đang chờ xác nhận hoàn tất."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Đi tới khu thao tác chi tiết</h2>
            <p>Giữ màn phê duyệt ngắn, khi cần xử lý sâu sẽ mở sang màn nghiệp vụ tương ứng.</p>
          </div>
        </div>
        <div className={styles.hubActionGrid}>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("transferHub")}>
            <div className={styles.hubActionHead}>
              <strong>Điều phối kho</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(pendingTransferRows.length) || "0"}</span>
            </div>
            <span>Tạo transfer mới và xem khả năng cấp hàng của từng chi nhánh.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("procurementOps")}>
            <div className={styles.hubActionHead}>
              <strong>Yêu cầu nhập</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(actionableProcurementRows.length) || "0"}</span>
            </div>
            <span>Xử lý danh sách đầy đủ và tạo yêu cầu nhập gửi BOD.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("faultyOps")}>
            <div className={styles.hubActionHead}>
              <strong>Hàng lỗi</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeHot}`}>{formatCountBadge(operationsFaultyRows.length) || "0"}</span>
            </div>
            <span>Mở khu escalation hàng lỗi để đánh giá và đẩy quyết định lên BOD.</span>
          </button>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Thông báo mới nhất</h2>
            <p>Chỉ lấy một nhóm thông báo gần nhất để màn phê duyệt không bị quá dài.</p>
          </div>
        </div>
        <div className={styles.notificationListPanel}>
          {notifications.slice(0, 6).map((item) => (
            <article key={item.id} className={`${styles.notificationCard} ${!item.readAt && item.isRead !== true ? styles.notificationCardUnread : ""}`}>
              <div className={styles.notificationCardHeader}>
                <div>
                  <strong>{getNotificationTitle(item)}</strong>
                  <span>{item.actor?.fullName || item.sender?.fullName || "Hệ thống"}</span>
                </div>
                {!item.readAt && item.isRead !== true ? <BellDot size={16} strokeWidth={2} /> : null}
              </div>
              <p>{getNotificationBody(item) || "Thông báo điều phối chưa có mô tả chi tiết."}</p>
              <div className={styles.ticketMeta}>
                <span>{dateTime(item.createdAt)}</span>
                {!item.readAt && item.isRead !== true ? (
                  <button type="button" onClick={() => markNotificationRead(item.id)} disabled={loading}>
                    Đánh dấu đã đọc
                  </button>
                ) : (
                  <span>Đã đọc</span>
                )}
              </div>
            </article>
          ))}
          {!notifications.length ? <div className={styles.emptyBox}>Chưa có thông báo vận hành nào.</div> : null}
        </div>
      </section>
    </section>
  );
}

