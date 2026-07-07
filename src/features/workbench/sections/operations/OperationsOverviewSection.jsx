import styles from "../../views/RoleWorkbenchPage.module.css";

function buildRevenueSummary(operationsBranchRevenueRows) {
  return operationsBranchRevenueRows.reduce(
    (accumulator, row) => {
      accumulator.posRevenue += Number(row.posRevenue || 0);
      accumulator.onlineRevenue += Number(row.onlineRevenue || 0);
      accumulator.totalRevenue += Number(row.totalRevenue || 0);
      accumulator.totalOrders += Number(row.totalOrders || 0);
      return accumulator;
    },
    { posRevenue: 0, onlineRevenue: 0, totalRevenue: 0, totalOrders: 0 },
  );
}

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
  reportRevenueByDayRows,
  reportRevenueByMonthRows,
  reportRevenueByYearRows,
}) {
  const pendingTransferRows = transfers.filter((row) => String(row.status || "") === "APPROVED");
  const unreadNotifications = notifications.filter((item) => !item.readAt && item.isRead !== true);
  const revenueSummary = buildRevenueSummary(operationsBranchRevenueRows);
  const normalizedOverview = {
    ...(overview || {}),
    posRevenue: revenueSummary.posRevenue,
    onlineRevenue: revenueSummary.onlineRevenue,
    totalRevenue: revenueSummary.totalRevenue,
  };

  if (activeId === "reports") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Báo cáo vận hành</h2>
              <p>Giữ lại phần doanh thu quan trọng nhất theo ngày, tháng và năm để đọc nhanh.</p>
            </div>
          </div>
          {overview ? <MetricGrid overview={normalizedOverview} /> : <div className={styles.emptyBox}>Chưa có tổng quan vận hành.</div>}
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Doanh thu theo ngày</h2>
              <p>14 ngày gần nhất trên toàn phạm vi vận hành hiện tại.</p>
            </div>
          </div>
          <Table
            rows={reportRevenueByDayRows}
            columns={[
              { key: "periodLabel", label: "Ngày" },
              { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
              { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
              { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
              { key: "totalOrders", label: "Tổng đơn" },
            ]}
            emptyText="Chưa có doanh thu theo ngày."
          />
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Doanh thu theo tháng</h2>
              <p>12 tháng gần nhất để nhìn xu hướng tăng giảm.</p>
            </div>
          </div>
          <Table
            rows={reportRevenueByMonthRows}
            columns={[
              { key: "periodLabel", label: "Tháng" },
              { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
              { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
              { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
              { key: "totalOrders", label: "Tổng đơn" },
            ]}
            emptyText="Chưa có doanh thu theo tháng."
          />
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Doanh thu theo năm</h2>
              <p>Tóm tắt doanh thu dài hạn toàn hệ thống.</p>
            </div>
          </div>
          <Table
            rows={reportRevenueByYearRows}
            columns={[
              { key: "periodLabel", label: "Năm" },
              { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
              { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
              { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
              { key: "totalOrders", label: "Tổng đơn" },
            ]}
            emptyText="Chưa có doanh thu theo năm."
          />
        </section>
      </section>
    );
  }

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Dashboard vận hành</h2>
            <p>Theo dõi doanh thu toàn hệ thống, hiệu suất chi nhánh, số đơn và tín hiệu điều phối tồn kho.</p>
          </div>
        </div>
        {overview ? <MetricGrid overview={normalizedOverview} /> : <div className={styles.emptyBox}>Chưa có tổng quan vận hành.</div>}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tóm tắt cùng nguồn số liệu</h2>
            <p>Các chỉ số dưới đây dùng cùng dữ liệu với bảng báo cáo doanh thu để tránh lệch số trong cùng trang.</p>
          </div>
        </div>
        <div className={styles.metricGrid}>
          <article className={styles.metricCard}>
            <span>Tổng doanh thu</span>
            <strong>{money(revenueSummary.totalRevenue)}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Doanh thu POS</span>
            <strong>{money(revenueSummary.posRevenue)}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Doanh thu online</span>
            <strong>{money(revenueSummary.onlineRevenue)}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Tổng đơn hàng</span>
            <strong>{revenueSummary.totalOrders}</strong>
          </article>
        </div>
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
            <p>Preview ngắn để nhìn nhanh top chi nhánh trước khi vào màn chi tiết.</p>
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
