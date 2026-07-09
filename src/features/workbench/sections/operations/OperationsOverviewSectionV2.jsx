import { useMemo, useState } from "react";
import styles from "../../views/RoleWorkbenchPage.module.css";

function buildRevenueSummary(rows) {
  return rows.reduce(
    (summary, row) => ({
      posRevenue: summary.posRevenue + Number(row.posRevenue || 0),
      onlineRevenue: summary.onlineRevenue + Number(row.onlineRevenue || 0),
      totalRevenue: summary.totalRevenue + Number(row.totalRevenue || 0),
      totalOrders: summary.totalOrders + Number(row.totalOrders || 0),
    }),
    { posRevenue: 0, onlineRevenue: 0, totalRevenue: 0, totalOrders: 0 },
  );
}

function buildPagedConfig(rows, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    rows: rows.slice(start, start + pageSize),
    totalItems: rows.length,
    totalPages,
    safePage,
  };
}

export default function OperationsOverviewSectionV2({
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
  PaginationControls,
  reportRevenueByDayRows,
  reportRevenueByMonthRows,
  reportRevenueByYearRows,
}) {
  const [dayPage, setDayPage] = useState(1);
  const [monthPage, setMonthPage] = useState(1);
  const [yearPage, setYearPage] = useState(1);
  const pageSize = 6;

  const pendingTransferRows = transfers.filter((row) => String(row.status || "").toUpperCase() === "APPROVED");
  const unreadNotifications = notifications.filter((item) => !item.readAt && item.isRead !== true);
  const revenueSummary = buildRevenueSummary(operationsBranchRevenueRows);

  const normalizedOverview = {
    ...(overview || {}),
    posRevenue: revenueSummary.posRevenue,
    onlineRevenue: revenueSummary.onlineRevenue,
    totalRevenue: revenueSummary.totalRevenue,
  };

  const dayConfig = useMemo(
    () => buildPagedConfig(reportRevenueByDayRows, dayPage, pageSize),
    [dayPage, reportRevenueByDayRows],
  );
  const monthConfig = useMemo(
    () => buildPagedConfig(reportRevenueByMonthRows, monthPage, pageSize),
    [monthPage, reportRevenueByMonthRows],
  );
  const yearConfig = useMemo(
    () => buildPagedConfig(reportRevenueByYearRows, yearPage, pageSize),
    [yearPage, reportRevenueByYearRows],
  );

  const reportColumns = [
    { key: "periodLabel", label: "Mốc thời gian" },
    { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
    { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
    { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
    { key: "totalOrders", label: "Tổng đơn" },
  ];

  if (activeId === "reports") {
    return (
      <section className={styles.stack}>
        <section className={styles.reportGrid}>
          <article className={`${styles.panel} ${styles.reportPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Doanh thu theo ngày</h2>
                <p>Các mốc gần nhất trên toàn hệ thống.</p>
              </div>
            </div>
            <Table rows={dayConfig.rows} columns={reportColumns} emptyText="Chưa có doanh thu theo ngày." />
            <PaginationControls
              page={dayConfig.safePage}
              totalPages={dayConfig.totalPages}
              totalItems={dayConfig.totalItems}
              pageSize={pageSize}
              onPageChange={setDayPage}
            />
          </article>

          <article className={`${styles.panel} ${styles.reportPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Doanh thu theo tháng</h2>
                <p>Theo dõi xu hướng doanh thu theo từng tháng.</p>
              </div>
            </div>
            <Table rows={monthConfig.rows} columns={reportColumns} emptyText="Chưa có doanh thu theo tháng." />
            <PaginationControls
              page={monthConfig.safePage}
              totalPages={monthConfig.totalPages}
              totalItems={monthConfig.totalItems}
              pageSize={pageSize}
              onPageChange={setMonthPage}
            />
          </article>

          <article className={`${styles.panel} ${styles.reportPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Doanh thu theo năm</h2>
                <p>Tóm tắt xu hướng doanh thu dài hạn.</p>
              </div>
            </div>
            <Table rows={yearConfig.rows} columns={reportColumns} emptyText="Chưa có doanh thu theo năm." />
            <PaginationControls
              page={yearConfig.safePage}
              totalPages={yearConfig.totalPages}
              totalItems={yearConfig.totalItems}
              pageSize={pageSize}
              onPageChange={setYearPage}
            />
          </article>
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
            <p>Theo dõi nhanh doanh thu, tín hiệu tồn kho và các đầu việc đang chờ OPS xử lý.</p>
          </div>
        </div>
        {overview ? <MetricGrid overview={normalizedOverview} /> : <div className={styles.emptyBox}>Chưa có tổng quan vận hành.</div>}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tóm tắt cùng nguồn dữ liệu</h2>
            <p>Các chỉ số dưới đây dùng cùng nguồn với báo cáo doanh thu để tránh lệch số.</p>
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
            <h2>Tóm tắt tác vụ</h2>
            <p>Giữ lại các tín hiệu chính để chuyển nhanh sang đúng màn hình thao tác.</p>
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
            <p>Từ dashboard có thể đi ngay sang đúng màn hình xử lý thay vì cuộn quá dài.</p>
          </div>
        </div>
        <div className={styles.hubActionGrid}>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("stockAlerts")}>
            <div className={styles.hubActionHead}>
              <strong>Cảnh báo tồn</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeHot}`}>
                {formatCountBadge(lowStockRows.length + operationsSlowMovingRows.length) || "0"}
              </span>
            </div>
            <span>Xem SKU sắp hết và SKU chậm luân chuyển.</span>
          </button>

          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("procurementOps")}>
            <div className={styles.hubActionHead}>
              <strong>Yêu cầu nhập</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>
                {formatCountBadge(operationsProcurementRows.length) || "0"}
              </span>
            </div>
            <span>Xử lý yêu cầu nhập từ supervisor và chuyển tiếp lên BOD khi cần.</span>
          </button>

          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("approvals")}>
            <div className={styles.hubActionHead}>
              <strong>Phê duyệt</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>
                {formatCountBadge(pendingTransferRows.length + unreadNotifications.length) || "0"}
              </span>
            </div>
            <span>Mở trung tâm các việc đang chờ OPS xác nhận hoặc phản hồi.</span>
          </button>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Xem nhanh doanh thu chi nhánh</h2>
            <p>Preview ngắn trước khi đi vào các báo cáo chi tiết.</p>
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
