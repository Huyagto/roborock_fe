import styles from "../views/RoleWorkbenchPage.module.css";

export default function OperationsOverviewSection({
  activeId,
  overview,
  MetricGrid,
  operationsBranchRevenueRows,
  operationsOrderStatusRows,
  transfers,
  notifications,
  setActiveId,
  formatCountBadge,
  lowStockRows,
  operationsSlowMovingRows,
  operationsProcurementRows,
  money,
  Table,
}) {
  const pendingTransferRows = transfers.filter((row) => String(row.status || "") === "APPROVED");
  const unreadNotifications = notifications.filter((item) => !item.readAt && item.isRead !== true);

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>{activeId === "reports" ? "Báo cáo vận hành" : "Dashboard vận hành"}</h2>
            <p>Theo dõi doanh thu toàn hệ thống, hiệu suất chi nhánh, số đơn và tín hiệu điều phối tồn kho.</p>
          </div>
        </div>
        {overview ? <MetricGrid overview={overview} /> : <div className={styles.emptyBox}>Chưa có tổng quan vận hành.</div>}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tóm tắt vận hành</h2>
            <p>Giữ lại các tín hiệu chính để từ báo cáo có thể đi nhanh sang đúng màn nghiệp vụ cần xử lý.</p>
          </div>
        </div>
        <div className={styles.metricGrid}>
          <article className={styles.metricCard}>
            <span>Chi nhánh có doanh thu</span>
            <strong>{operationsBranchRevenueRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Trạng thái đơn đang theo dõi</span>
            <strong>{operationsOrderStatusRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Transfer chờ hoàn tất</span>
            <strong>{pendingTransferRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Thông báo chưa đọc</span>
            <strong>{unreadNotifications.length}</strong>
          </article>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Lối tắt thao tác</h2>
            <p>Từ báo cáo có thể chuyển ngay sang đúng khu xử lý thay vì cuộn trong một màn quá dài.</p>
          </div>
        </div>
        <div className={styles.hubActionGrid}>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("branchInventory")}>
            <div className={styles.hubActionHead}>
              <strong>Tồn kho chi nhánh</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeCool}`}>{formatCountBadge(operationsBranchRevenueRows.length) || "0"}</span>
            </div>
            <span>Xem tổng tồn từng chi nhánh để quyết định điều phối hoặc bổ sung hàng.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("stockAlerts")}>
            <div className={styles.hubActionHead}>
              <strong>Cảnh báo tồn</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeHot}`}>{formatCountBadge(lowStockRows.length + operationsSlowMovingRows.length) || "0"}</span>
            </div>
            <span>Mở danh sách SKU sắp hết và SKU chậm luân chuyển.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("procurementOps")}>
            <div className={styles.hubActionHead}>
              <strong>Yêu cầu nhập</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(operationsProcurementRows.length) || "0"}</span>
            </div>
            <span>Đi tới khu duyệt yêu cầu nhập và tạo đề xuất gửi BOD.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("approvals")}>
            <div className={styles.hubActionHead}>
              <strong>Phê duyệt</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(pendingTransferRows.length + unreadNotifications.length) || "0"}</span>
            </div>
            <span>Mở trung tâm các việc đang chờ ops xác nhận hoặc phản hồi.</span>
          </button>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Xem nhanh số liệu</h2>
            <p>Preview ngắn để nhìn nhanh top chi nhánh và nhịp trạng thái đơn trước khi vào màn chi tiết.</p>
          </div>
        </div>
        <Table
          rows={operationsBranchRevenueRows.slice(0, 5)}
          columns={[
            { key: "branchName", label: "Chi nhánh" },
            { key: "totalRevenue", label: "Tổng doanh thu", render: (row) => money(row.totalRevenue) },
            { key: "totalOrders", label: "Tổng đơn" },
            { key: "avgOrderValue", label: "TB / đơn", render: (row) => money(row.avgOrderValue) },
          ]}
          emptyText="Chưa có dữ liệu doanh thu theo chi nhánh."
        />
      </section>
    </section>
  );
}
