import styles from "@/shared/ui/admin/AdminSurface.module.css";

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

export default function BodOverviewSection({
  activeId,
  overview,
  MetricGrid,
  operationsBranchRevenueRows,
  procurementRequests,
  auditLogs,
  importReceipts,
  operationsFaultyRows,
  setActiveId,
  formatCountBadge,
  money,
  Table,
  reportRevenueByDayRows,
  reportRevenueByMonthRows,
  reportRevenueByYearRows,
}) {
  const pendingBodProcurementRows = procurementRequests
    .filter((item) => String(item.status || "") === "WAITING_BOD_APPROVAL")
    .sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0));
  const branchReportLogs = auditLogs.filter((item) => String(item.action || "").includes("branch-report"));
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
        <section className={styles.reportGrid}>
          <section className={`${styles.panel} ${styles.reportPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Doanh thu theo ngày</h2>
                <p>14 ngày gần nhất của toàn hệ thống.</p>
              </div>
            </div>
            <Table
              rows={reportRevenueByDayRows}
              columns={[
                { key: "periodLabel", label: "Ngày" },
                { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
                { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
                { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
                { key: "totalOrders", label: "Đơn" },
              ]}
              emptyText="Chưa có doanh thu theo ngày."
            />
          </section>

          <section className={`${styles.panel} ${styles.reportPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Doanh thu theo tháng</h2>
                <p>12 tháng gần nhất để nhìn nhịp tăng trưởng.</p>
              </div>
            </div>
            <Table
              rows={reportRevenueByMonthRows}
              columns={[
                { key: "periodLabel", label: "Tháng" },
                { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
                { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
                { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
                { key: "totalOrders", label: "Đơn" },
              ]}
              emptyText="Chưa có doanh thu theo tháng."
            />
          </section>

          <section className={`${styles.panel} ${styles.reportPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Doanh thu theo năm</h2>
                <p>Tóm tắt doanh thu dài hạn cho quyết định điều hành.</p>
              </div>
            </div>
            <Table
              rows={reportRevenueByYearRows}
              columns={[
                { key: "periodLabel", label: "Năm" },
                { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
                { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
                { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
                { key: "totalOrders", label: "Đơn" },
              ]}
              emptyText="Chưa có doanh thu theo năm."
            />
          </section>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Tóm tắt vận hành</h2>
              <p>Các chỉ số cần theo dõi nhanh khi xem báo cáo.</p>
            </div>
          </div>

          <div className={styles.listCards}>
            <article className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>Yêu cầu nhập chờ duyệt</strong>
                <span>{pendingBodProcurementRows.length}</span>
              </div>
              <p>Các đề xuất nhập hàng từ Operations Manager đang chờ điều hành phê duyệt.</p>
            </article>

            <article className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>Báo cáo từ manager</strong>
                <span>{branchReportLogs.length}</span>
              </div>
              <p>Tổng số báo cáo chi nhánh và vận hành đã ghi nhận trong hệ thống.</p>
            </article>
          </div>
        </section>
      </section>
    );
  }

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tổng quan hệ thống</h2>
            <p>Theo dõi doanh thu toàn hệ thống, tồn kho, hàng lỗi và các quyết định đang chờ phê duyệt ở cấp công ty.</p>
          </div>
        </div>
        {overview ? <MetricGrid overview={normalizedOverview} /> : <div className={styles.emptyBox}>Chưa có tổng quan điều hành.</div>}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tóm tắt cùng nguồn số liệu</h2>
            <p>Các KPI doanh thu ở đây dùng cùng dữ liệu với bảng doanh thu theo chi nhánh để tránh lệch thông tin trong trang tổng quan.</p>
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
            <h2>Lối tắt vận hành</h2>
            <p>Gộp phần Trung tâm vận hành vào ngay trong tổng quan để đi thẳng tới đúng khu xử lý mà không cần một menu trung gian riêng.</p>
          </div>
        </div>
        <div className={styles.hubActionGrid}>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId?.("bodProcurement")}>
            <div className={styles.hubActionHead}>
              <strong>Procurement NCC</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(procurementRequests.length) || "0"}</span>
            </div>
            <span>Theo dõi toàn bộ yêu cầu procurement, nhà cung cấp và trạng thái ở cấp điều hành.</span>
          </button>

          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId?.("bodImports")}>
            <div className={styles.hubActionHead}>
              <strong>Phiếu nhập NCC</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeCool}`}>{formatCountBadge(importReceipts.length) || "0"}</span>
            </div>
            <span>Tạo phiếu nhập hàng từ nhà cung cấp và mở lịch sử các phiếu nhập đã phát sinh.</span>
          </button>

          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId?.("bodFaulty")}>
            <div className={styles.hubActionHead}>
              <strong>Hàng lỗi điều hành</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeHot}`}>{formatCountBadge(operationsFaultyRows.length) || "0"}</span>
            </div>
            <span>Xử lý các case hàng lỗi được Operations Manager chuyển lên cấp điều hành.</span>
          </button>

          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId?.("approvals")}>
            <div className={styles.hubActionHead}>
              <strong>Phê duyệt</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(pendingBodProcurementRows.length) || "0"}</span>
            </div>
            <span>Mở danh sách các yêu cầu nhập đang chờ BOD phê duyệt và các báo cáo cần rà soát.</span>
          </button>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Doanh thu theo chi nhánh</h2>
            <p>Gộp doanh thu POS và online trên toàn hệ thống để so sánh nhanh hiệu quả từng chi nhánh.</p>
          </div>
        </div>
        <Table
          rows={operationsBranchRevenueRows}
          columns={[
            { key: "branchName", label: "Chi nhánh" },
            { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
            { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
            { key: "totalRevenue", label: "Tổng doanh thu", render: (row) => money(row.totalRevenue) },
            { key: "totalOrders", label: "Tổng đơn" },
          ]}
          emptyText="Chưa có dữ liệu doanh thu theo chi nhánh."
        />
      </section>
    </section>
  );
}
