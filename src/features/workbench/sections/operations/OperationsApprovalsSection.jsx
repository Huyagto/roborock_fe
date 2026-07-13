import { BellDot } from "lucide-react";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

function canShowUnread(item) {
  return !item.readAt && item.isRead !== true;
}

function getNotificationRoute(item, getNotificationTitle, getNotificationBody) {
  const text = `${getNotificationTitle(item) || ""} ${getNotificationBody(item) || ""}`.toLowerCase();

  if (text.includes("transfer") || text.includes("dieu phoi") || text.includes("điều phối") || text.includes("chuyen kho") || text.includes("chuyển kho")) {
    return { id: "transferHub", label: "Mở điều phối kho" };
  }

  if (text.includes("procurement") || text.includes("yeu cau nhap") || text.includes("yêu cầu nhập") || text.includes("nhap hang") || text.includes("nhập hàng") || text.includes("bod")) {
    return { id: "procurementOps", label: "Mở yêu cầu nhập" };
  }

  if (text.includes("faulty") || text.includes("hang loi") || text.includes("hàng lỗi") || text.includes("bao hanh") || text.includes("bảo hành") || text.includes("loi") || text.includes("lỗi")) {
    return { id: "faultyOps", label: "Mở hàng lỗi" };
  }

  if (text.includes("ton kho") || text.includes("tồn kho") || text.includes("sku") || text.includes("canh bao ton") || text.includes("cảnh báo tồn")) {
    return { id: "inventory", label: "Mở tồn kho" };
  }

  return { id: "operations", label: "Mở tổng quan OPS" };
}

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
  updateProcurementStatusAction,
  getNotificationTitle,
  getNotificationBody,
  markNotificationRead,
}) {
  const pendingTransferRows = transfers.filter((row) =>
    ["APPROVED", "SOURCE_WAREHOUSE_PICKING", "IN_TRANSIT", "DISCREPANCY_REPORTED"].includes(String(row.status || "").toUpperCase()),
  );

  const actionableProcurementRows = operationsProcurementRows.filter((row) =>
    ["SUPERVISOR_APPROVED", "OPS_REVIEWING"].includes(String(row.status || "").toUpperCase()),
  );

  const unreadNotifications = notifications.filter(canShowUnread);

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Trung tâm chờ xử lý</h2>
            <p>Giữ lại đúng các đầu việc OPS còn thao tác được thay vì chỉ xem thông báo.</p>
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
            <strong>{unreadNotifications.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Case hàng lỗi đang theo dõi</span>
            <strong>{operationsFaultyRows.length}</strong>
          </article>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Transfer chờ xác nhận</h2>
            <p>OPS có thể hoàn tất trực tiếp tại đây, hoặc mở khu điều phối nếu cần xử lý sâu hơn.</p>
          </div>
        </div>
        <Table
          rows={pendingTransferRows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            {
              key: "route",
              label: "Tuyến",
              render: (row) => `${row.fromWarehouse?.branch?.name || "-"} -> ${row.toWarehouse?.branch?.name || "-"}`,
            },
            { key: "status", label: "Trạng thái" },
            { key: "items", label: "Mặt hàng", render: (row) => `${row.items?.length || 0} item` },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  {["APPROVED", "SOURCE_WAREHOUSE_PICKING"].includes(row.status) ? <button type="button" onClick={() => updateTransferStatus(row.id, "CANCELLED")} disabled={loading}>Hủy và trả tồn giữ</button> : null}
                  <button type="button" onClick={() => setActiveId("transferHub")}>Mở điều phối</button>
                </div>
              ),
            },
          ]}
          emptyText="Chưa có transfer nào đang chờ OPS xác nhận."
        />
        {!pendingTransferRows.length ? (
          <div className={styles.formActions}>
            <button type="button" onClick={() => setActiveId("transferHub")}>
              Mở điều phối kho
            </button>
          </div>
        ) : null}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yêu cầu nhập đang chờ OPS</h2>
            <p>OPS có thể nhận xử lý, trình BOD hoặc từ chối trực tiếp ngay tại đây.</p>
          </div>
        </div>
        <Table
          rows={actionableProcurementRows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            {
              key: "warehouse",
              label: "Kho yêu cầu",
              render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}`,
            },
            { key: "requester", label: "Người tạo", render: (row) => row.requester?.fullName || "-" },
            { key: "status", label: "Trạng thái" },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => {
                const normalizedStatus = String(row.status || "").toUpperCase();

                return (
                  <div className={styles.inlineActions}>
                    {normalizedStatus === "SUPERVISOR_APPROVED" ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateProcurementStatusAction(row.id, "OPS_REVIEWING", `Đã nhận xử lý yêu cầu nhập #${row.id}.`)
                        }
                        disabled={loading}
                      >
                        Nhận xử lý
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() =>
                        updateProcurementStatusAction(
                          row.id,
                          "WAITING_BOD_APPROVAL",
                          `Đã chuyển yêu cầu nhập #${row.id} lên BOD để phê duyệt.`,
                        )
                      }
                      disabled={loading}
                    >
                      Trình BOD
                    </button>
                    <button
                      type="button"
                      onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)}
                      disabled={loading}
                    >
                      Từ chối
                    </button>
                  </div>
                );
              },
            },
          ]}
          emptyText="Chưa có yêu cầu nhập nào đang chờ OPS quyết định."
        />
        {!actionableProcurementRows.length ? (
          <div className={styles.formActions}>
            <button type="button" onClick={() => setActiveId("procurementOps")}>
              Mở khu yêu cầu nhập
            </button>
          </div>
        ) : null}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Đi tới khu thao tác chi tiết</h2>
            <p>Màn này giữ ngắn, khi cần xử lý sâu có thể mở đúng khu nghiệp vụ.</p>
          </div>
        </div>
        <div className={styles.hubActionGrid}>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("transferHub")}>
            <div className={styles.hubActionHead}>
              <strong>Điều phối kho</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>
                {formatCountBadge(pendingTransferRows.length) || "0"}
              </span>
            </div>
            <span>Tạo transfer mới và xem khả năng cấp hàng giữa các kho.</span>
          </button>

          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("procurementOps")}>
            <div className={styles.hubActionHead}>
              <strong>Yêu cầu nhập</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>
                {formatCountBadge(actionableProcurementRows.length) || "0"}
              </span>
            </div>
            <span>Mở danh sách đầy đủ để xem chi tiết và xử lý theo từng yêu cầu.</span>
          </button>

          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("faultyOps")}>
            <div className={styles.hubActionHead}>
              <strong>Hàng lỗi</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeHot}`}>
                {formatCountBadge(operationsFaultyRows.length) || "0"}
              </span>
            </div>
            <span>Mở khu escalation hàng lỗi để đánh giá và đẩy quyết định tiếp theo.</span>
          </button>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Thông báo mới nhất</h2>
            <p>Ngoài đánh dấu đã đọc, mỗi thông báo giờ đều có lối mở nhanh sang đúng khu xử lý.</p>
          </div>
        </div>
        <div className={styles.notificationListPanel}>
          {notifications.slice(0, 6).map((item) => {
            const route = getNotificationRoute(item, getNotificationTitle, getNotificationBody);

            return (
              <article
                key={item.id}
                className={`${styles.notificationCard} ${canShowUnread(item) ? styles.notificationCardUnread : ""}`}
              >
                <div className={styles.notificationCardHeader}>
                  <div>
                    <strong>{getNotificationTitle(item)}</strong>
                    <span>{item.actor?.fullName || item.sender?.fullName || "Hệ thống"}</span>
                  </div>
                  {canShowUnread(item) ? <BellDot size={16} strokeWidth={2} /> : null}
                </div>

                <p>{getNotificationBody(item) || "Thông báo điều phối chưa có mô tả chi tiết."}</p>

                <div className={styles.ticketMeta}>
                  <span>{dateTime(item.createdAt)}</span>
                  {!canShowUnread(item) ? <span>Đã đọc</span> : null}
                </div>

                <div className={styles.ticketActions}>
                  <button type="button" onClick={() => setActiveId(route.id)}>
                    {route.label}
                  </button>
                  {canShowUnread(item) ? (
                    <button type="button" onClick={() => markNotificationRead(item.id)} disabled={loading}>
                      Đánh dấu đã đọc
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
          {!notifications.length ? <div className={styles.emptyBox}>Chưa có thông báo vận hành nào.</div> : null}
        </div>
      </section>
    </section>
  );
}
