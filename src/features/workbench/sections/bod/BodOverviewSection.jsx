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

export default function BodOverviewSection({
  activeId,
  overview,
  MetricGrid,
  operationsBranchRevenueRows,
  procurementRequests,
  auditLogs,
  money,
  Table,
  reportRevenueByDayRows,
  reportRevenueByMonthRows,
  reportRevenueByYearRows,
}) {
  const pendingBodProcurementRows = procurementRequests
    .filter((item) => String(item.status || "") === "WAITING_BOD_APPROVAL")
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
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
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Báo cáo điều hành</h2>
              <p>Rút gọn để ban điều hành tập trung vào doanh thu ngày, tháng và năm.</p>
            </div>
          </div>
          {overview ? <MetricGrid overview={normalizedOverview} /> : <div className={styles.emptyBox}>Chưa có tổng quan điều hành.</div>}
        </section>

        <section className={styles.panel}>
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
              { key: "totalOrders", label: "Tổng đơn" },
            ]}
            emptyText="Chưa có doanh thu theo ngày."
          />
        </section>

        <section className={styles.panel}>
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
              { key: "totalOrders", label: "Tổng đơn" },
            ]}
            emptyText="Chưa có doanh thu theo tháng."
          />
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Doanh thu theo năm</h2>
              <p>Tóm tắt doanh thu dài hạn cho các quyết định điều hành.</p>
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

        <section className={styles.panel}>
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
            <h2>Dashboard điều hành</h2>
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

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>KPI điều hành</h2>
            <p>Giữ lại các chỉ số đang dùng được ngay cho quyết định điều hành, không hiển thị các module chưa triển khai xong.</p>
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
            <p>Báo cáo chi nhánh và vận hành đã được ghi nhận trong lịch sử để phục vụ quyết định điều hành.</p>
          </article>
        </div>
      </section>
    </section>
  );
}
